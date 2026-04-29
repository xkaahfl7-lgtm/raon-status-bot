const { Client, GatewayIntentBits } = require("discord.js");
const fetch = require("node-fetch");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const TOKEN = process.env.TOKEN;
const CHANNEL_ID = process.env.CHANNEL_ID;

const SERVER_IP = "103.218.172.235";
const SERVER_PORT = "30120";

async function updateStatus() {
  try {
    const res = await fetch(`http://${SERVER_IP}:${SERVER_PORT}/players.json`);
    const players = await res.json();

    const channel = await client.channels.fetch(CHANNEL_ID);

    await channel.setName(`🟢접속자수｜${players.length}명`);
    console.log("업데이트 완료");
  } catch (e) {
    const channel = await client.channels.fetch(CHANNEL_ID);
    await channel.setName(`🔴서버오프라인`);
    console.log("오프라인");
  }
}

client.once("ready", async () => {
  console.log(`${client.user.tag} 실행완료`);
  updateStatus();
  setInterval(updateStatus, 60000);
});

client.login(TOKEN);
