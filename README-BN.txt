আমাদের কোম্পানি — একক অ্যাপ
=============================
এটি একটিমাত্র ওয়েব অ্যাপ। আলাদা “বন্ধু আড্ডা” বা “বন্ধুর খোজ” অ্যাপ/ট্যাব নেই।
মূল অ্যাপের মধ্যে রয়েছে Google লগইন, গ্রুপ ও সদস্য, গ্রুপ চ্যাট, অডিও কল, লাইভ GPS (অ্যাপ খোলা থাকলে), গন্তব্য খোঁজা ও রাস্তার রুট, ট্রিপ/ব্যক্তিগত হিসাবের UI এবং SOS UI।

Firebase project: amader-company-6f237
Google Authentication-এ Google provider চালু রাখুন।
Authentication > Settings > Authorized domains-এ GitHub Pages-এর host যোগ করুন (যেমন USERNAME.github.io)।
Firestore Rules প্রকাশ করতে FIRESTORE-RULES.txt ব্যবহার করুন।

GitHub Pages:
1) ZIP extract করে ভেতরের সব ফাইল repository root-এ দিন।
2) Settings > Pages > Source: GitHub Actions.
3) .github/workflows/deploy.yml ফাইলটি তৈরি করুন।
4) Actions ট্যাবে deployment সফল হলে GitHub Pages URL খুলুন।

সীমাবদ্ধতা:
- SOS UI-কে জরুরি কল/এসএমএস/পুশ নোটিফিকেশন হিসেবে ধরে নেবেন না।
- GPS আপডেট অ্যাপ/ব্রাউজার সক্রিয় থাকা ও অনুমতি থাকার ওপর নির্ভরশীল; background tracking নিশ্চয়তা নেই।
- Jitsi দিয়ে অডিও কল খোলে; এটি নিজস্ব Firebase calling backend নয়।
- এই প্যাকেজের কিছু হিসাব/ট্রিপ অংশ ডিভাইস-লোকাল UI/ডেটা হতে পারে; সবকিছু multi-device cloud sync হিসেবে যাচাইকৃত নয়।
- Firebase Rules publish ও live test ছাড়া অনলাইন কার্যকারিতা নিশ্চিত নয়।
