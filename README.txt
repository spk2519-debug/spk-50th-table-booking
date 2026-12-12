วิธีติดตั้งหน้าแรกบน GitHub Pages

ไฟล์ในชุดนี้:
- index.html : หน้าแรกเว็บไซต์ มีปุ่มไปหน้าจองโต๊ะ
- banner-50th.webp : ภาพหัวเว็บที่ผู้ใช้แนบมา

ก่อนอัปโหลด:
1. เปิด index.html ด้วย Notepad หรือ VS Code
2. ค้นหาคำว่า PASTE_YOUR_APPS_SCRIPT_EXEC_URL_HERE
3. แทนที่ด้วย URL Web App ของ Google Apps Script ที่ลงท้ายด้วย /exec
   ตัวอย่างรูปแบบ: https://script.google.com/macros/s/รหัส-deployment/exec
4. บันทึกไฟล์

อัปโหลด:
1. เข้า GitHub Repository
2. เปิดโฟลเดอร์หลัก (root) ของ Repository
3. อัปโหลด index.html และ banner-50th.webp ไว้ระดับเดียวกัน
4. Commit changes
5. รอ GitHub Pages อัปเดต แล้วเปิด URL GitHub Pages เดิม

หมายเหตุ:
- หน้าแรกนี้จะไม่ redirect อัตโนมัติ ผู้เข้าชมจะเห็นภาพหัวเว็บและปุ่มก่อน
- เมื่อกดปุ่มจึงเปิด Google Apps Script ในแท็บใหม่
- ห้ามลบ banner-50th.webp หรือเปลี่ยนชื่อไฟล์ เว้นแต่จะแก้ชื่อใน index.html ด้วย
- อย่าเผยแพร่ข้อมูลส่วนตัวหรือรหัสผู้ดูแลใน GitHub
