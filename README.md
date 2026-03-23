# 🛒 GroceryGo — Grocery Management System

A modern, Blinkit-inspired Grocery Management System built with **Supabase (PostgreSQL)** for DBMS Lab.

## 🚀 Setup Instructions

### Step 1: Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project (note down the **Project URL** and **anon public key**)

### Step 2: Run Database Schema
1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the entire contents of `schema.sql` and run it
3. This creates 7 tables with sample data

### Step 3: Add Credentials
1. Open `js/config.js`
2. Replace `YOUR_SUPABASE_URL` with your Project URL
3. Replace `YOUR_SUPABASE_ANON_KEY` with your anon public key

### Step 4: Run the App
- Simply open `index.html` in your browser (or use VS Code Live Server)

---

## 📊 Database — 7 Tables

| Table | Purpose |
|---|---|
| `customers` | Customer profiles |
| `categories` | Product categories |
| `products` | Product catalog |
| `orders` | Order headers |
| `order_items` | Line items per order |
| `delivery_agents` | Delivery staff |
| `payments` | Payment records |

## 💾 DBMS Queries — 14 Concepts

| # | Concept |
|---|---|
| 1 | INNER JOIN (3 tables) |
| 2 | LEFT JOIN |
| 3 | GROUP BY + SUM |
| 4 | GROUP BY + HAVING |
| 5 | Subquery (NOT IN) |
| 6 | ORDER BY + LIMIT |
| 7 | COUNT + GROUP BY |
| 8 | AVG + ROUND |
| 9 | BETWEEN + DATE |
| 10 | LIKE pattern matching |
| 11 | EXISTS subquery |
| 12 | CASE WHEN |
| 13 | CREATE VIEW |
| 14 | COALESCE + LEFT JOIN |

## 🛠️ Tech Stack
- **Frontend**: HTML, CSS, JavaScript
- **Backend**: Supabase (PostgreSQL)
- **Design**: Dark theme with green accents, glassmorphism
