const platformLinks = {
  windows: {
    url: "https://ai-story-releases-1308456628.cos.ap-beijing.myqcloud.com/releases/1.0/AI.Story_1.0.0_x64-setup.exe",
    filename: "AI.Story_1.0.0_x64-setup.exe",
  },
  "mac-arm": {
    url: "https://ai-story-releases-1308456628.cos.ap-beijing.myqcloud.com/releases/1.0/AI.Story_1.0.0_aarch64.dmg",
    filename: "AI.Story_1.0.0_aarch64.dmg",
  },
  "mac-intel": {
    url: "https://ai-story-releases-1308456628.cos.ap-beijing.myqcloud.com/releases/1.0/AI.Story_1.0.0_x64.dmg",
    filename: "AI.Story_1.0.0_x64.dmg",
  },
};

function currentPlatform() {
  const source = `${navigator.userAgentData?.platform || ""} ${navigator.platform || ""} ${navigator.userAgent || ""}`.toLowerCase();

  if (source.includes("win")) return "windows";
  if (source.includes("mac")) return /(arm|apple)/.test(source) ? "mac-arm" : "mac-intel";
  return "windows";
}

document.querySelectorAll("[data-platform]").forEach((link) => {
  const download = platformLinks[link.dataset.platform];
  if (!download) return;

  link.href = download.url;
  link.download = download.filename;
  link.removeAttribute("target");
  link.removeAttribute("rel");
});

document.querySelector(`[data-download-card="${currentPlatform()}"]`)?.classList.add("recommended");
