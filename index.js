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
const CONNECT_LINK = `https://cfx.re/join/103.218.172.235`;

let statusMessage = null;

async function getServerStatus() {
  try {
    const res = await fetch(`http://${SERVER_IP}:${SERVER_PORT}/players.json`, {
      timeout: 5000
    });

    if (!res.ok) throw new Error("서버 응답 없음");

    const players = await res.json();

    return {
      online: true,
      count: players.length
    };
  } catch (error) {
    return {
      online: false,
      count: 0
    };
  }
}

async function updateStatusMessage() {
  const channel = await client.channels.fetch(CHANNEL_ID);
  const status = await getServerStatus();

  const embed = new EmbedBuilder()
    .setTitle("🌸 RAON 서버 실시간 상태")
    .setColor(status.online ? 0x2ecc71 : 0xe74c3c)
    .addFields(
      {
        name: "서버 상태",
        value: status.online ? "🟢 온라인" : "🔴 오프라인",
        inline: true
      },
      {
        name: "현재 접속자",
        value: `👥 ${status.count}명`,
        inline: true
      },
      {
        name: "접속 방법",
        value: `\`connect ${SERVER_IP}\``,
        inline: false
      }
    )
    .setFooter({ text: "RAON SERVER • 1분마다 자동 갱신" })
    .setTimestamp();

  const button = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setLabel("🚀 바로 접속하기")
      .setStyle(ButtonStyle.Link)
      .setURL(CONNECT_LINK)
  );

  if (!statusMessage) {
    const messages = await channel.messages.fetch({ limit: 20 });
    statusMessage = messages.find(
      msg => msg.author.id === client.user.id && msg.embeds.length > 0
    );
  }

  if (statusMessage) {
    await statusMessage.edit({
      embeds: [embed],
      components: [button]
    });
  } else {
    statusMessage = await channel.send({
      embeds: [embed],
      components: [button]
    });
  }

  console.log(`RAON 상태 갱신 완료 / ${status.online ? "온라인" : "오프라인"} / ${status.count}명`);
}

client.once("ready", async () => {
  console.log(`${client.user.tag} 서버상태봇 실행완료`);

  await updateStatusMessage();

  setInterval(updateStatusMessage, 60 * 1000);
});

client.login(TOKEN);
