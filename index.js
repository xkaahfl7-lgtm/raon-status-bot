const { 
  Client, 
  GatewayIntentBits, 
  EmbedBuilder, 
  ActionRowBuilder, 
  ButtonBuilder, 
  ButtonStyle 
} = require("discord.js");
const fetch = require("node-fetch");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const TOKEN = process.env.TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

const SERVER_IP = "103.218.172.235";
const SERVER_PORT = "30120";

// FiveM 서버 목록 링크
const CONNECT_URL = `https://servers.fivem.net/servers/detail/${SERVER_IP}:${SERVER_PORT}`;

let statusMessage = null;
let lastChannelName = "";

async function getPlayers() {
  const res = await fetch(`http://${SERVER_IP}:${SERVER_PORT}/players.json`, { timeout: 5000 });
  if (!res.ok) throw new Error("players.json 응답 실패");
  return await res.json();
}

async function updateStatus() {
  const channel = await client.channels.fetch(CHANNEL_ID);

  try {
    const players = await getPlayers();
    const count = players.length;

    const newName = `🟢접속자수｜${count}명`;

    if (lastChannelName !== newName) {
      await channel.setName(newName);
      lastChannelName = newName;
    }

    const embed = new EmbedBuilder()
      .setTitle("🌸 RAON 서버 실시간 상태")
      .setColor(0x2ecc71)
      .addFields(
        { name: "서버 상태", value: "🟢 온라인", inline: true },
        { name: "현재 접속자", value: `👥 ${count}명`, inline: true },
        { name: "접속 방법", value: `\`connect ${SERVER_IP}\``, inline: false }
      )
      .setFooter({ text: "RAON SERVER • 1분마다 자동 갱신" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("🚀 바로 접속하기")
        .setStyle(ButtonStyle.Link)
        .setURL(CONNECT_URL)
    );

    if (!statusMessage) {
      const messages = await channel.messages.fetch({ limit: 10 });
      statusMessage = messages.find(msg => msg.author.id === client.user.id);
    }

    if (statusMessage) {
      await statusMessage.edit({ embeds: [embed], components: [row] });
    } else {
      statusMessage = await channel.send({ embeds: [embed], components: [row] });
    }

    console.log(`온라인 / 접속자 ${count}명`);
  } catch (e) {
    const newName = `🔴서버오프라인`;

    if (lastChannelName !== newName) {
      await channel.setName(newName);
      lastChannelName = newName;
    }

    const embed = new EmbedBuilder()
      .setTitle("🌸 RAON 서버 실시간 상태")
      .setColor(0xe74c3c)
      .addFields(
        { name: "서버 상태", value: "🔴 오프라인", inline: true },
        { name: "현재 접속자", value: "👥 0명", inline: true },
        { name: "접속 주소", value: `\`connect ${SERVER_IP}\``, inline: false }
      )
      .setFooter({ text: "RAON SERVER • 서버 응답 없음" })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("🚀 바로 접속하기")
        .setStyle(ButtonStyle.Link)
        .setURL(CONNECT_URL)
    );

    if (!statusMessage) {
      const messages = await channel.messages.fetch({ limit: 10 });
      statusMessage = messages.find(msg => msg.author.id === client.user.id);
    }

    if (statusMessage) {
      await statusMessage.edit({ embeds: [embed], components: [row] });
    } else {
      statusMessage = await channel.send({ embeds: [embed], components: [row] });
    }

    console.log("서버 오프라인");
  }
}

client.once("ready", async () => {
  console.log(`${client.user.tag} 서버상태봇 실행완료`);
  await updateStatus();
  setInterval(updateStatus, 60000);
});

client.login(TOKEN);
