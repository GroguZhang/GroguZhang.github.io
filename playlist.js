// 聆听室曲目配置：回家后只需将本地 MP3 放入 assets/audio/ 并修改 src 即可
window.LISTENING_PLAYLIST = [
  {
    title: "Symphony No. 9 'From the New World', Op. 95 — II. Largo",
    composer: "Antonín Dvořák · Herbert von Karajan / Berliner Philharmoniker",
    note: "英国管在弦乐弱奏之上缓缓铺陈，像深夜灯下翻看一张跨越十年的老卡——克制、辽阔，且带着一点乡愁。",
    // 优先尝试本地文件；若尚未放入，则自动启用内置柔和和弦氛围音或在线音源
    src: "assets/audio/new_world_largo.mp3",
    duration: "12:18"
  }
];
