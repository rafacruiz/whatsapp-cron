import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys";
import cron from "node-cron";
import { differenceInDays } from "date-fns";
import qrcode from "qrcode-terminal";

const fechaObjetivo = new Date("2027-01-01");

async function start() {
    const { state, saveCreds } = await useMultiFileAuthState("auth");

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false,
        browser: ["Ubuntu", "Chrome", "20.0.04"] // 👈 IMPORTANTE
    });

    sock.ev.on("connection.update", (update) => {
        const { connection, qr, lastDisconnect } = update;

        if (qr) {
            console.log("Escanea este QR:");
            qrcode.generate(qr, { small: true });
        }

        if (connection === "open") {
            console.log("✅ Conectado correctamente");
        }

        if (connection === "close") {
            const reason = lastDisconnect?.error?.output?.statusCode;
            console.log("❌ Conexión cerrada:", reason);

            // Reintentar si no es logout
            if (reason !== DisconnectReason.loggedOut) {
                start();
            }
        }
    });

    sock.ev.on("creds.update", saveCreds);

    cron.schedule("0 9 * * *", async () => {
        const hoy = new Date();
        const dias = differenceInDays(fechaObjetivo, hoy);

        const mensaje = `⏳ Quedan ${dias} días`;

        await sock.sendMessage("ID_DEL_GRUPO@g.us", { text: mensaje });
    });
}

start();