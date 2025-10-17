# 🎮 2048 — React + TypeScript + Vite

A smooth and modern web version of the classic **2048** game — built with **React**, **TypeScript**, and **Vite**.  
Includes animations, swipe controls, undo history, and auto-saved high scores.

---

## 🚀 Features

- 🧩 Classic 4×4 grid gameplay (configurable 5×5 / 6×6)
- 🎨 Smooth merge & spawn animations
- 📱 Touch & swipe support for mobile
- 🕹️ Keyboard controls: Arrow keys / WASD
- 🔄 Undo last 20 moves
- 💾 Best score saved locally
- 🔘 Focus Board button for keyboard accessibility
- ⚡ Built with Vite for ultra-fast dev & build

---

## 🧠 Game Rules

1. Use arrow keys or swipe to move tiles.
2. When two tiles with the same number collide — they **merge into one!**
3. Each valid move spawns a new tile (2 or 4).
4. Keep merging until you reach **2048**.
5. No moves left? Game Over!

---

## 🛠️ Tech Stack

- **Frontend:** React 18 + TypeScript  
- **Build Tool:** Vite  
- **Styling:** CSS3 animations (no frameworks)
- **State Logic:** Functional reducers (pure functions)

---

## ⚙️ Setup & Run Locally

```bash
# clone the repo
git clone https://github.com/Aditi2354/2048-react-ts-vite.git

cd 2048-react-ts-vite

# install dependencies
npm install

# start development server
npm run dev
Then open the printed localhost: link in your browser.

🏗️ Build for Production
bash

🧩 Folder Structure
2048-react-ts-vite/
 ├── public/
 │   └── favicon.svg
 ├── src/
 │   ├── App.tsx
 │   ├── game.ts        # pure logic functions
 │   ├── main.tsx       # entry point
 │   └── styles.css
 ├── package.json
 ├── tsconfig.json
 └── vite.config.ts
Copy code
npm run build
npm run preview
