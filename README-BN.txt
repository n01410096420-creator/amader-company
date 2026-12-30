বন্ধু আড্ডা — Firebase সংযোগসহ প্রাথমিক সংস্করণ
Firebase Project ID: amader-company-6f237

চালু আছে:
- Google Authentication redirect login (Google provider enable করার পর)
- Firestore-এ users প্রোফাইল সংরক্ষণ
- Firestore-এ গ্রুপ তৈরি ও মালিক/সদস্য UID সংরক্ষণ

এখনো তৈরি হয়নি:
- গ্রুপ কোড দিয়ে সদস্য যোগদান
- লাইভ চ্যাট/ছবি শেয়ার
- ভ্রমণ, ইভেন্ট ও পূর্ণ হিসাব
- চূড়ান্ত Firestore Security Rules

Firebase Console-এ:
1. Authentication > Sign-in method > Google Enable.
2. Authentication > Settings > Authorized domains-এ GitHub Pages domain যোগ করুন।
3. Firestore Database তৈরি করুন।
4. HTTPS GitHub Pages-এ পরীক্ষা করুন; file:// preview-তে Google login কাজ করবে না।

API key ক্লায়েন্ট অ্যাপে থাকা স্বাভাবিক; ডেটা সুরক্ষার জন্য Firestore Security Rules অবশ্যই লাগবে। Production ব্যবহারের আগে Rules বসান।
