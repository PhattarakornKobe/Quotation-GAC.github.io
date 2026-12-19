/* ==========================================================
   ตั้งค่าที่เก็บรูป และสีรถ — แก้ที่ไฟล์นี้ที่เดียว
   ทุก path อ้างอิงจากโฟลเดอร์เดียวกับ index.html
   ========================================================== */
const CONFIG = {
  // โลโก้มุมซ้ายบน
  logo: "assets/logo.png",

  // สีรถที่แสดงตอนเปิดหน้า (ใช้ชื่อ key จาก cars ด้านล่าง)
  defaultCar: "i60white",

  // เพิ่มสีใหม่ได้โดยเพิ่ม 1 บรรทัด
  //   label  = ข้อความที่แสดงบนปุ่ม และใส่ในช่อง "สีภายนอก" อัตโนมัติ
  //   swatch = สีของจุดเล็กๆ บนปุ่ม
  //   image  = ที่เก็บไฟล์รูปรถ
  cars: {
    i60white: { label: "Polar White (ขาว)", swatch: "#f4f4f2", image: "assets/i60_polarwhite.webp" },
    i60grey:      { label: "Ocean Grey (เทา)",swatch: "#cfcfcf", image: "assets/i60_oceangrey.webp" },
    i60silver:      { label: "Lunar Silver (เงิน)",swatch: "#9a9fa5", image: "assets/i60_lunarsilver.webp" },
    i60black:      { label: "Nightblack (ดำ)",swatch: "#000000", image: "assets/i60_nightblack.webp" },
   
  },

  // ตัวต่อท้ายตัวเลขเงิน เช่น 809,111-
  currencySuffix: "-",
};
