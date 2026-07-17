const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

// Patches ios/Podfile's post_install hook to fix the fmt consteval build
// error under Xcode 26.4+ / Apple Clang 21 (facebook/react-native#55601,
// fmtlib/fmt#4740). Necessary because this project uses Continuous Native
// Generation — ios/ is regenerated on every prebuild/EAS build, so a
// manual edit to ios/Podfile never survives. This plugin reinjects the
// patch logic into the generated Podfile every time.
// Remove once React Native bundles fmt >= 12.1.0 (RN >= 0.83.9 / Expo SDK 56+).
const withFmtConstevalFix = (config) => {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const podfilePath = path.join(config.modRequest.platformProjectRoot, 'Podfile');
      let contents = fs.readFileSync(podfilePath, 'utf-8');

      console.log('[withFmtConstevalFix] Plugin is running against', podfilePath);

      if (contents.includes('fmt_base_h')) {
        console.log('[withFmtConstevalFix] Patch marker already present, skipping injection.');
        return config;
      }

      const patchBlock = `
    # Local-only workaround for Xcode 26.4+ / Apple Clang 21 consteval strictness
    # breaking fmt 11.x bundled via RCT-Folly (facebook/react-native#55601, fmtlib/fmt#4740).
    puts '[withFmtConstevalFix] post_install patch block executing'
    fmt_base_h = File.join(__dir__, 'Pods', 'fmt', 'include', 'fmt', 'base.h')
    if File.exist?(fmt_base_h)
      fmt_contents = File.read(fmt_base_h)
      fmt_patched = fmt_contents.sub(
        '#elif defined(__cpp_consteval)',
        '#elif defined(__cpp_consteval) && !defined(__apple_build_version__)'
      )
      if fmt_patched != fmt_contents
        File.write(fmt_base_h, fmt_patched)
        puts '[withFmtConstevalFix] Successfully patched fmt/base.h'
      else
        raise "[withFmtConstevalFix] ERROR: fmt/base.h found but pattern did not match - patch NOT applied. Check fmt version/content."
      end
    else
      raise "[withFmtConstevalFix] ERROR: fmt/base.h not found at #{fmt_base_h} - Pods not installed yet or fmt pod missing."
    end
`;

      const marker = /(react_native_post_install\(\s*\n(?:.*\n)*?\s*\)\s*\n)/;

      if (marker.test(contents)) {
        contents = contents.replace(marker, `$1${patchBlock}`);
        console.log('[withFmtConstevalFix] Injected patch block after react_native_post_install call.');
      } else {
        contents = contents.replace(
          /(post_install do \|installer\|\n)/,
          `$1${patchBlock}`
        );
        console.log('[withFmtConstevalFix] Injected patch block after post_install block start (fallback marker).');
      }

      fs.writeFileSync(podfilePath, contents);
      return config;
    },
  ]);
};

module.exports = withFmtConstevalFix;