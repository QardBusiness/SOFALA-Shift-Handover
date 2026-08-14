const express = require("express");
const app = express();
app.use(express.json());

console.log("🔄 Iniciando SOFALA Shift-Handover...");

// Banco de dados simulado para armazenar o último fechamento de turno
let latestHandover = {
  shiftCompleted: "Manhã",
  manager: "Carlos (Gerente)",
  cashBalance: "R$ 300,00",
  criticalNotes: "Aviso: A chapa 2 está desarmando o disjuntor. Não utilizar.",
  timestamp: new Date().toISOString(),
};

app.get("/", (req, res) => {
  res.send("Shift-Handover ONLINE");
});

// Rota para a equipe da noite ler o resumo do turno anterior assim que logar
app.get("/api/handover/status", (req, res) => {
  res.json(latestHandover);
});

// A IA Katlyn processando o áudio do gerente que está indo embora
app.post("/api/handover/record", (req, res) => {
  const { command } = req.body;
  console.log(`\n🎙️ Fechamento de Turno Recebido: "${command}"`);

  // Simulação da IA estruturando o áudio caótico em um relatório limpo
  setTimeout(() => {
    latestHandover = {
      shiftCompleted: "Tarde",
      manager: "Usuário Atual",
      cashBalance: "Calculado pela IA",
      criticalNotes: command, // No MVP, exibimos a transcrição direta como nota crítica
      timestamp: new Date().toISOString(),
    };

    res.json({
      success: true,
      agent: "Katlyn AI",
      message: "Turno encerrado. Dados consolidados para a próxima equipe.",
    });
  }, 1200);
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`📡 Shift-Handover operando na porta ${port}.`);
});
