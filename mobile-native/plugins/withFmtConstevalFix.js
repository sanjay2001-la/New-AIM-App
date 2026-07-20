const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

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
      pattern = /#\\s*define\\s+FMT_USE_CONSTEVAL\\s+1/
      match_count = fmt_contents.scan(pattern).length
      puts "[withFmtConstevalFix] Found #{match_count} occurrence(s) matching FMT_USE_CONSTEVAL definition"
      fmt_patched = fmt_contents.gsub(pattern, '#define FMT_USE_CONSTEVAL 0')
      if fmt_patched != fmt_contents
        File.write(fmt_base_h, fmt_patched)
        puts "[withFmtConstevalFix] Successfully forced FMT_USE_CONSTEVAL to 0 in #{match_count} place(s)"
      else
        raise "[withFmtConstevalFix] ERROR: fmt/base.h found but pattern did not match - fmt version/structure may have changed."
      end
    else
      raise "[withFmtConstevalFix] ERROR: fmt/base.h not found at \#{fmt_base_h} - Pods not installed yet or fmt pod missing."
    end
`;

      const marker = /(react_native_post_install\(\s*\n(?:.*\n)*?\s*\)\s*\n)/;

      if (marker.test(contents)) {
        contents = contents.replace(marker, `$1${patchBlock}`);
      } else {
        contents = contents.replace(
          /(post_install do \|installer\|\n)/,
          `$1${patchBlock}`
        );
      }

      fs.writeFileSync(podfilePath, contents);
      return config;
    },
  ]);
};

module.exports = withFmtConstevalFix;