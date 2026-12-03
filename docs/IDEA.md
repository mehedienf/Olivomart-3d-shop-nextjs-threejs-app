Error: API error (attempt 1): transport error (Unavailable, HTTP 503): No capacity available for model gemini-4-neon-medium on the server: UNAVAILABLE (code 503): No capacity available for model gemini-4-neon-medium on the server (Error ID: f201b3a8-f5fa-4e03-ac1e-d87e8b79611b-670-2010)

আপনার পর্যবেক্ষণ একদম ঠিক—খোলাখুলি বললে:

### ১. বর্তমানে কী দিয়ে বানানো?
এখন পর্যন্ত দোকানের সবকিছু (শেলফ, দেয়াল, ক্যারেক্টার, কার্ট, গাছ, প্রোডাক্ট) সরাসরি **Three.js / React Three Fiber-এর কোডের সাধারণ জ্যামিতিক শেপ** (`boxGeometry`, `cylinderGeometry`, `sphereGeometry`, `capsuleGeometry`) আর সলিড রঙ দিয়ে বানানো। এতে অ্যাপ অনেক হালকা ও দ্রুত হয়েছে, কিন্তু দেখতে কার্টুনিশ/লো-পলি লাগে।

---

### ২. PUBG বা আধুনিক Realistic গেমের মতো গ্রাফিক্স করতে কী লাগবে?

হ্যাঁ, সত্যিকারের রিয়ালিস্টিক গ্রাফিক্স আনতে **৩টি জিনিস একসাথে লাগে**:

1. **Blender / অপটিমাইজড 3D `.glb` মডেল**:
   - আসল সুপারমার্কেট শেলফ, চিলার/ফ্রিজ, শপিং কার্ট, প্রোডাক্ট প্যাকেজিং ও রাস্তার প্রপস **Blender**-এ বানিয়ে (অথবা Sketchfab / Poly Haven / Fab থেকে নিয়ে) **Draco + KTX2** কম্প্রেশনসহ `.glb` হিসেবে ব্যবহার করতে হয়।
   - রিয়েলিস্টিক মানুষের মতো ক্যারেক্টারের জন্য **Mixamo** বা **Ready Player Me / Blender** থেকে রিগড (Rigged + Idle/Walk/Run/Grab animation) `.glb` ক্যারেক্টার নিতে হয়।
2. **PBR Textures (Albedo + Normal + Roughness + AO Maps)**:
   - শুধু একরঙা ম্যাটেরিয়ালের বদলে আসল ফটো-ভিত্তিক **PBR টেক্সচার** (যেমন: আসল মার্বেল টাইলস, অ্যাসফল্ট রাস্তা, কাঠ, ব্রাশড স্টিল, প্রোডাক্ট লেবেল) দিলে গ্রাফিক্সের মান রাতারাতি অনেকগুণ বেড়ে যায়। (Poly Haven / ambientCG থেকে ফ্রি পাওয়া যায়।)
3. **HDRI Lighting + Post-Processing**:
   - আসল **HDRI Environment Lighting**, **Ambient Occlusion (N8AO / SSAO)** (যাতে কোনাগুলোতে বাস্তব ছায়া পড়ে), **Contact Shadows**, এবং `@react-three/postprocessing` (Bloom + ACES ToneMapping)।

> **বাস্তব নোট:** PUBG নেটিভ Unreal Engine-এ চলে (কয়েক GB ডাউনলোড), আর আমাদেরটা ব্রাউজারে (WebGL)। তবে **Blender GLB (Draco/KTX2 compressed) + PBR Textures + Post-processing** দিয়ে ব্রাউজারেই **Supermarket Simulator**-এর মতো অনেক রিয়ালিস্টিক লুক আনা সম্ভব—এবং সব মিলিয়ে ১৫–২৫ MB-এর মধ্যেই ৬০ FPS-এ চালানো যায়।

---

### ৩. এখন কীভাবে এগোবেন?

আপনি কোনটা দিয়ে শুরু করতে চান?
1. **ধাপ ১ (দ্রুত ভিজ্যুয়াল আপগ্রেড)**: আমি এখনই **PBR Textures (টাইলস, অ্যাসফল্ট, কাঠ, মেটাল, দেয়াল) + Post-Processing (Ambient Occlusion, Bloom, Soft Shadows)** যোগ করে পুরো স্টোরটার লাইটিং ও টেক্সচার অনেক বেশি রিয়ালিস্টিক করে দিই।
2. **ধাপ ২ (Blender / `.glb` Asset Pipeline)**: আমরা `apps/web/public/models/`-এ **Draco + Meshopt সাপোর্টেড মডুলার GLB লোডার** সেটআপ করি, যাতে আপনি Blender বা Mixamo/Sketchfab থেকে রিয়ালিস্টিক `.glb` (শেলফ, কার্ট, প্রোডাক্ট, রিগড ক্যারেক্টার) রাখলেই অটোমেটিক লোড হয়ে যায়।

কোনটা দিয়ে শুরু করব?