# Generate Secret key
openssl rand -base64 64

# 1. สร้างโปรเจกต์ Next.js
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
cd meeting-room-system

# 2. ติดตั้งแพ็กเกจหลัก (Prisma, Auth.js, เข้ารหัสรหัสผ่าน bcryptjs, Icons, Validation)
npm install @prisma/client@6 next-auth@beta bcryptjs lucide-react zod axios mysql2
npm install -D prisma@6 tsx @types/bcryptjs @types/node
npm install -D tailwindcss@latest @tailwindcss/postcss@latest
npm install pdf-lib @pdf-lib/fontkit

# 3. สร้างโฟลเดอร์ prisma สำหรับ MySQL
npx prisma init --datasource-provider mysql

# สร้างตารางทั้งหมดจาก prisma/schema.prisma ลงใน meeting_db ทันที
npx prisma db push

# สร้าง Prisma Client และรันข้อมูลเริ่มต้น (Admin, User, ห้องประชุม, อุปกรณ์)
npx prisma generate
npx prisma db seed
npx tsx prisma/seed.ts
