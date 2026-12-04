MY HISAB - SETUP GUIDE (Hindi)

महत्वपूर्ण:
- यह तैयार starter app है, लेकिन आपके Firebase प्रोजेक्ट से जोड़ने के बाद ही OTP और Cloud save चलेंगे।
- Firebase Phone Authentication के SMS के लिए billing account / Blaze plan आवश्यक हो सकता है और SMS भेजने पर शुल्क लगता है। ऐप का बाकी छोटा उपयोग free quota में रह सकता है, लेकिन usage के अनुसार शुल्क संभव है।
- अपने Firebase billing budget alerts लगाएँ और SMS region policy में केवल India allow करें।
- OTP किसी को न बताएं। Firebase config वेब ऐप में दिखती है; असली सुरक्षा Firestore Security Rules से आती है।

STEP 1: Firebase प्रोजेक्ट बनाएँ
1. https://console.firebase.google.com खोलें।
2. Google account से sign in करें और Add project दबाएँ।
3. Project का नाम my-hisab रखें।
4. Project बनने पर Web app (</>) जोड़ें।
5. Firebase जो config दिखाए, उसे कॉपी करें।

STEP 2: Firebase में सेविंग चालू करें
1. Build > Firestore Database > Create database चुनें।
2. Production mode चुनें।
3. Firestore > Rules में firestore.rules की पूरी सामग्री paste करके Publish करें।
4. Build > Authentication > Get started > Sign-in method में Phone enable करें।
5. Authentication Settings में SMS region policy खोलकर India allow करें।
6. Authentication Settings > Authorized domains में अपनी hosting domain जोड़ें।
7. Phone SMS production use के लिए Firebase billing account जोड़ना पड़ता है; SMS प्रति संदेश billed है। पहले billing और limits समझ लें।

STEP 3: ऐप को Firebase से जोड़ें
1. app.js खोलें।
2. firebaseConfig में PASTE_ वाली values को Firebase Web app config से बदलें।
3. फाइलें HTTPS static hosting पर upload करें। GitHub Pages या Firebase Hosting इस्तेमाल कर सकते हैं।
4. Hosting domain को Firebase Authentication > Authorized domains में add करें।
5. वेबसाइट मोबाइल Chrome में खोलें > menu > Add to Home screen / Install app।

STEP 4: टेस्ट
- पहले Firebase Console में Authentication के Phone provider में test phone number और fixed test code सेट करके टेस्ट कर सकते हैं।
- असली SMS टेस्ट करने से पहले billing, SMS region policy और budget alerts जांचें।
- लॉगिन के बाद आमदनी/खर्च जोड़ें और दूसरे फोन में उसी नंबर से लॉगिन करके जाँचें।

डेटा संरचना:
users/{आपका Firebase UID}/transactions/{entry}
इसलिए signed-in user केवल अपना डेटा पढ़/लिख सकता है, जैसा Firestore rules में सेट है।

Features:
- Phone OTP login
- Cloud Firestore transactions
- Income / expense totals and monthly balance
- Category, date and note
- Delete entry
- CSV export (Excel में खुलता है)
- Print to PDF
- Installable PWA

नोट:
- यह शुरुआती version है। PDF बटन browser print dialog खोलता है; वहाँ Save as PDF चुनें।
- CSV फाइल Excel में खुलती है।
- इस starter में अलग multi-user/shared business access, automatic scheduled backups, password/PIN lock, bank sync शामिल नहीं हैं।
- डेटा के लिए समय-समय पर CSV/PDF backup डाउनलोड करें।
