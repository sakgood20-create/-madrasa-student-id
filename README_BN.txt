মাদ্রাসা স্টুডেন্ট আইডি কার্ড — QR অনলাইন সংস্করণ

ZIP-এর ভিতরে:
- index.html — মূল ছাত্র/শিক্ষক কার্ড তৈরির অ্যাপ
- student.html — QR স্ক্যান করলে প্রকাশ্য পরিচিতি পেজ
- netlify/functions/student.mjs — নিরাপদ API (অনলাইন সংরক্ষণ, দেখা ও মুছে ফেলা)
- netlify.toml — Netlify deploy configuration
- package.json — Netlify Blobs dependency

GitHub-এ আপলোড:
1. ZIP Extract করুন।
2. এই ফোল্ডারের ভেতরের সব ফাইল/ফোল্ডার GitHub repository-র Root-এ আপলোড করুন।
3. Root-এ index.html, student.html, netlify.toml, package.json এবং netlify/functions/student.mjs আছে কি না দেখুন।
4. Netlify-তে GitHub repository connect করে deploy করুন। শুধু drag-and-drop manual deploy ব্যবহার করবেন না; এতে Functions deploy হবে না।
5. Netlify Site configuration → Environment variables-এ STUDENT_ADMIN_TOKEN নামে একটি দীর্ঘ, গোপন token যোগ করুন।
6. Save করার পর নতুন deploy চালু করুন।
7. অ্যাপ থেকে ছাত্র/শিক্ষকের তথ্য অনলাইনে পাঠাতে চাইলে একই token দিন।

QR পেজে প্রকাশ্য তথ্য:
মাদ্রাসার নাম, ছাত্র/শিক্ষকের নাম, পিতার নাম, ছবি, আইডি নম্বর, রোল/কর্মী নম্বর, বিভাগ এবং শিক্ষাবর্ষ/যোগদান।
জন্মতারিখ, মোবাইল নম্বর ও ঠিকানা QR পেজে দেখানো হয় না এবং সার্ভার থেকেও প্রকাশ করা হয় না।

গুরুত্বপূর্ণ:
- অনলাইন তথ্য Netlify Blobs-এ রাখা হয়; Supabase প্রয়োজন নেই।
- STUDENT_ADMIN_TOKEN কাউকে দেবেন না এবং GitHub-এ লিখবেন না।
- Netlify-তে Environment Variable যোগ করার পর অবশ্যই নতুন deploy দিন।
- Netlify Function-এর প্রথম বাস্তব deploy ও live পরীক্ষা না হওয়া পর্যন্ত অনলাইন সংরক্ষণ সফল হয়েছে ধরে নেবেন না।


QR প্রোফাইলে প্রকাশিত তথ্য: শিক্ষার্থীর/শিক্ষকের মোবাইল নম্বরও QR কোড স্ক্যান করলে সবার কাছে দেখা যাবে। তাই নম্বরটি প্রকাশের আগে নিশ্চিত হয়ে নিন।
