const express = require("express")
const cors = require("cors")
const { v4: uuidv4 } = require("uuid")

const app = express()
app.use(cors())
app.use(express.json())

let wallets = [
  { id: "w1", name: "Wallet A", balance: 10000 },
  { id: "w2", name: "Wallet B", balance: 5000 },
]

let banks = [
  { id: "b1", name: "Citi Bank", accountNumber: "XXXX-0001", balance: 5000000 },
  { id: "b2", name: "Barclays",  accountNumber: "XXXX-0002", balance: 120353 },
]

let transactions = []

app.get("/api/wallets", (req, res) => {
  const total = wallets.reduce((sum, w) => sum + w.balance, 0)
  res.json({ wallets, totalBalance: total })
})

app.post("/api/wallets/deposit", (req, res) => {
  const { walletId, amount } = req.body
  const wallet = wallets.find(w => w.id === walletId)
  if (!wallet) return res.status(404).json({ message: "Wallet not found" })
  if (!amount || amount <= 0) return res.status(400).json({ message: "Invalid amount" })
  wallet.balance += Number(amount)
  const txn = { id: uuidv4(), type: "credit", walletId, amount, date: new Date().toISOString(), status: "success" }
  transactions.unshift(txn)
  res.json({ message: "Deposit successful", newBalance: wallet.balance, transaction: txn })
})

app.post("/api/wallets/withdraw", (req, res) => {
  const { walletId, amount } = req.body
  const wallet = wallets.find(w => w.id === walletId)
  if (!wallet) return res.status(404).json({ message: "Wallet not found" })
  if (!amount || amount <= 0) return res.status(400).json({ message: "Invalid amount" })
  if (wallet.balance < amount) return res.status(400).json({ message: "Insufficient balance" })
  wallet.balance -= Number(amount)
  const txn = { id: uuidv4(), type: "debit", walletId, amount, date: new Date().toISOString(), status: "success" }
  transactions.unshift(txn)
  res.json({ message: "Withdrawal successful", newBalance: wallet.balance, transaction: txn })
})

app.get("/api/banks", (req, res) => {
  res.json({ banks })
})

app.post("/api/banks", (req, res) => {
  const { name, accountNumber, balance } = req.body
  if (!name || !accountNumber) return res.status(400).json({ message: "Name and account number required" })
  const bank = { id: uuidv4(), name, accountNumber, balance: Number(balance) || 0 }
  banks.push(bank)
  res.status(201).json({ message: "Bank added", bank })
})

app.get("/api/transactions", (req, res) => {
  res.json({ transactions })
})

app.listen(5000, () => {
  console.log("✅ Server running at http://localhost:5000")
})