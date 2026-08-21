const repository = "zdw19840929/AIStory";
const releasePage = `https://github.com/${repository}/releases/latest`;
const latestReleaseApi = `https://api.github.com/repos/${repository}/releases/latest`;

const platformLinks = {
  windows: releasePage,
  "mac-arm": releasePage,
  "mac-intel": releasePage,
};

function normalizedAssetName(asset) {
  return String(asset?.name || "").toLowerCase();
}

function findAssets(assets) {
  const windows = assets.find((asset) => normalizedAssetName(asset).endsWith(".exe"));
  const dmgAssets = assets.filter((asset) => normalizedAssetName(asset).endsWith(".dmg"));
  const macArm = dmgAssets.find((asset) => /(aarch64|arm64|apple[-_ ]?silicon)/.test(normalizedAssetName(asset)));
  const macIntel = dmgAssets.find((asset) => /(x86_64|x64|intel)/.test(normalizedAssetName(asset)));

  return {
    windows,
    "mac-arm": macArm || (dmgAssets.length === 1 ? dmgAssets[0] : undefined),
    "mac-intel": macIntel || (dmgAssets.length === 1 ? dmgAssets[0] : undefined),
  };
}

function currentPlatform() {
  const source = `${navigator.userAgentData?.platform || ""} ${navigator.platform || ""} ${navigator.userAgent || ""}`.toLowerCase();

  if (source.includes("win")) return "windows";
  if (source.includes("mac")) {
    return /(arm|apple)/.test(source) ? "mac-arm" : "mac-intel";
  }
  return "windows";
}

function platformLabel(platform) {
  if (platform === "mac-arm") return "下载 Apple 芯片版";
  if (platform === "mac-intel") return "下载 Intel Mac 版";
  return "下载 Windows 版";
}

function updateLinks() {
  document.querySelectorAll("[data-platform]").forEach((link) => {
    const platform = link.dataset.platform;
    link.href = platformLinks[platform] || releasePage;
    link.target = "_blank";
    link.rel = "noreferrer";
  });

  const preferred = currentPlatform();
  const primary = document.querySelector("#primary-download");
  primary.href = platformLinks[preferred] || releasePage;
  primary.textContent = platformLabel(preferred);
  primary.target = "_blank";
  primary.rel = "noreferrer";

  document.querySelector(`[data-download-card="${preferred}"]`)?.classList.add("recommended");
}

async function loadLatestRelease() {
  const status = document.querySelector("#release-status");
  const version = document.querySelector("#release-version");

  try {
    const response = await fetch(latestReleaseApi, {
      headers: { Accept: "application/vnd.github+json" },
    });

    if (!response.ok) {
      throw new Error(`GitHub API ${response.status}`);
    }

    const release = await response.json();
    const assets = findAssets(Array.isArray(release.assets) ? release.assets : []);

    Object.entries(assets).forEach(([platform, asset]) => {
      if (asset?.browser_download_url) {
        platformLinks[platform] = asset.browser_download_url;
      }
    });

    const versionName = release.tag_name || release.name || "最新版";
    const readyCount = Object.values(assets).filter(Boolean).length;
    version.textContent = `${versionName} 已发布`;
    status.textContent = readyCount
      ? `${versionName}，已找到 ${readyCount} 个平台安装包。`
      : `${versionName} 已发布，安装包正在构建或尚未上传。`;
  } catch (error) {
    version.textContent = "前往 GitHub 获取最新版";
    status.textContent = "暂时无法自动读取安装包，下载按钮已切换到 GitHub Releases。";
  }

  updateLinks();
}

updateLinks();
loadLatestRelease();
