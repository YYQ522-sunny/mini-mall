import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash("admin123456", 10);
  const customerPasswordHash = await bcrypt.hash("customer123456", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@xiaoqing.dev" },
    update: {},
    create: {
      email: "admin@xiaoqing.dev",
      passwordHash: adminPasswordHash,
      name: "Admin",
      role: "ADMIN",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "customer@xiaoqing.dev" },
    update: {},
    create: {
      email: "customer@xiaoqing.dev",
      passwordHash: customerPasswordHash,
      name: "Test Customer",
      role: "CUSTOMER",
    },
  });

  const categories = [
    { name: "电子产品", slug: "electronics", description: "手机、电脑及配件" },
    { name: "服饰", slug: "clothing", description: "男装、女装与配饰" },
    { name: "家居厨房", slug: "home-kitchen", description: "家具、厨具与日用品" },
    { name: "图书", slug: "books", description: "纸质书与电子书" },
  ];

  const createdCategories = await Promise.all(
    categories.map((cat) =>
      prisma.category.upsert({
        where: { slug: cat.slug },
        update: {},
        create: cat,
      })
    )
  );

  const categoryMap = Object.fromEntries(createdCategories.map((c) => [c.slug, c.id]));

  const products = [
    // 电子产品 - 使用 LoremFlickr 提供相关图片
    { name: "iPhone 15 Pro", slug: "iphone-15-pro", description: "苹果旗舰手机，A17 Pro芯片", priceCents: 799900, stock: 10, categoryId: categoryMap.electronics, imageUrl: "https://loremflickr.com/400/300/iphone,smartphone,mobile" },
    { name: "MacBook Pro 16", slug: "macbook-pro-16", description: "专业级笔记本电脑，M4芯片", priceCents: 199900, stock: 5, categoryId: categoryMap.electronics, imageUrl: "https://loremflickr.com/400/300/macbook,laptop,computer" },
    { name: "iPad Air", slug: "ipad-air", description: "轻薄高性能平板电脑", priceCents: 59900, stock: 15, categoryId: categoryMap.electronics, imageUrl: "https://loremflickr.com/400/300/ipad,tablet,technology" },
    { name: "AirPods Pro", slug: "airpods-pro", description: "主动降噪无线耳机", priceCents: 19900, stock: 20, categoryId: categoryMap.electronics, imageUrl: "https://loremflickr.com/400/300/earbuds,headphones,wireless" },
    { name: "USB-C 充电器", slug: "usb-c-charger", description: "65W快速充电头，兼容多设备", priceCents: 499, stock: 50, categoryId: categoryMap.electronics, imageUrl: "https://loremflickr.com/400/300/charger,adapter,power" },

    // 服饰 - 使用 LoremFlickr 提供相关图片
    { name: "羽绒服", slug: "down-jacket", description: "冬季保暖羽绒服，轻便易收纳", priceCents: 59900, stock: 12, categoryId: categoryMap.clothing, imageUrl: "https://loremflickr.com/400/300/jacket,winter,coat" },
    { name: "牛仔裤", slug: "jeans", description: "经典深蓝牛仔裤，百搭款", priceCents: 29900, stock: 25, categoryId: categoryMap.clothing, imageUrl: "https://loremflickr.com/400/300/jeans,denim,pants" },
    { name: "运动T恤", slug: "sport-tshirt", description: "速干透气运动T恤", priceCents: 9900, stock: 30, categoryId: categoryMap.clothing, imageUrl: "https://loremflickr.com/400/300/shirt,athletic,sports" },
    { name: "皮革腰带", slug: "leather-belt", description: "天然牛皮腰带，经久耐用", priceCents: 19900, stock: 18, categoryId: categoryMap.clothing, imageUrl: "https://loremflickr.com/400/300/belt,leather,fashion" },
    { name: "棉质卫衣", slug: "hoodie", description: "舒适棉质卫衣，防风保暖", priceCents: 29900, stock: 22, categoryId: categoryMap.clothing, imageUrl: "https://loremflickr.com/400/300/hoodie,sweatshirt,sweater" },

    // 家居厨房 - 使用 LoremFlickr 提供相关图片
    { name: "电饭煲", slug: "rice-cooker", description: "智能电饭煲，多种烹饪模式", priceCents: 49900, stock: 8, categoryId: categoryMap["home-kitchen"], imageUrl: "https://loremflickr.com/400/300/kitchen,appliance,cooking" },
    { name: "不粘锅套装", slug: "cookware-set", description: "3件套不粘锅，健康烹饪", priceCents: 79900, stock: 6, categoryId: categoryMap["home-kitchen"], imageUrl: "https://loremflickr.com/400/300/cookware,pan,kitchen" },
    { name: "咖啡机", slug: "coffee-maker", description: "全自动咖啡机，一键出咖啡", priceCents: 89900, stock: 4, categoryId: categoryMap["home-kitchen"], imageUrl: "https://loremflickr.com/400/300/coffee,machine,espresso" },
    { name: "台灯", slug: "desk-lamp", description: "LED护眼台灯，可调色温", priceCents: 14900, stock: 20, categoryId: categoryMap["home-kitchen"], imageUrl: "https://loremflickr.com/400/300/lamp,light,desk" },
    { name: "地毯", slug: "carpet", description: "柔软舒适地毯，易清洁", priceCents: 34900, stock: 10, categoryId: categoryMap["home-kitchen"], imageUrl: "https://loremflickr.com/400/300/carpet,rug,floor" },

    // 图书 - 为每本书提供相关的书籍图片
    { name: "JavaScript高级程序设计", slug: "js-advanced", description: "深入学习JavaScript编程", priceCents: 13900, stock: 15, categoryId: categoryMap.books, imageUrl: "https://loremflickr.com/400/300/book,programming,code" },
    { name: "活着", slug: "living", description: "余华著作，人生哲学小说", priceCents: 1890, stock: 40, categoryId: categoryMap.books, imageUrl: "https://loremflickr.com/400/300/book,novel,reading" },
    { name: "三体", slug: "three-body", description: "刘慈欣科幻巨著", priceCents: 2980, stock: 35, categoryId: categoryMap.books, imageUrl: "https://loremflickr.com/400/300/book,scifi,fiction" },
    { name: "人工智能基础", slug: "ai-basics", description: "AI入门必读书籍", priceCents: 8900, stock: 12, categoryId: categoryMap.books, imageUrl: "https://loremflickr.com/400/300/book,ai,technology" },
    { name: "穆斯林的葬礼", slug: "muslim-funeral", description: "霍达长篇小说", priceCents: 2980, stock: 20, categoryId: categoryMap.books, imageUrl: "https://loremflickr.com/400/300/book,novel,library" },
  ];

  let productCount = 0;
  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: { stock: product.stock, imageUrl: product.imageUrl },
      create: product,
    });
    productCount++;
  }

  console.log("Seed complete:");
  console.log(`  admin:    ${admin.email} / admin123456`);
  console.log(`  customer: ${customer.email} / customer123456`);
  console.log(`  categories: ${categories.length}`);
  console.log(`  products: ${productCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
