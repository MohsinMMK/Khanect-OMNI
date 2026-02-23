
export const patientData = {
  id: "57685-LK",
  name: "Taigo Wilkinson",
  avatar: "/avatars/taigo.jpg", // Placeholder
  status: "In progress",
  demographics: {
    gender: "Male",
    dob: "09/07/1989 (35 y.o)",
    phone: "546-4646-4646",
    address: "7 Jones Dr New York, NY 10034",
    email: "taigo.example@gmail.com",
    registrationDate: "12/11/2006",
    bloodType: "O+"
  },
  allergies: {
    count: 2,
    items: ["Blueberries", "Dust"]
  },
  diagnosisHistory: [
    { condition: "Ophthalmologica consultation", date: "12/12/2023", code: "2ghdy756" },
    { condition: "Ophthalmologica consultation", date: "12/12/2023", code: "2ghdy756" }
  ],
  clinicalHistory: {
    healthScore: 83,
    systems: [
      { name: "Endocrine system", score: 83, status: "Normal", color: "bg-accent-yellow" },
      { name: "Urinary and reproductive system", score: 93, status: "Normal", color: "bg-accent-pink" },
      { name: "Skeletal system", score: 47, status: "Attention", color: "bg-blue-300" },
      { name: "Immune system", score: 25, status: "Critical", color: "bg-accent-yellow" },
      { name: "Digestive system", score: 78, status: "Normal", color: "bg-green-700" },
      { name: "Cardiovascular system", score: 87, status: "Normal", color: "bg-accent-pink" },
      { name: "Nervous system", score: 90, status: "Normal", color: "bg-blue-300" },
      { name: "Respiratory system", score: 30, status: "Critical", color: "bg-green-700" },
    ],
    vitals: {
      heartRate: [
        { time: '12/05', bpm: 75 },
        { time: '13/05', bpm: 54 },
        { time: '14/05', bpm: 123 },
        { time: '15/05', bpm: 89 },
        { time: '16/05', bpm: 80 },
        { time: '17/05', bpm: 72 },
        { time: '18/05', bpm: 78 },
      ],
      weight: [
        { month: '12/12/2023', weight: 58 },
        { month: '01/01/2024', weight: 65 },
        { month: '02/01/2024', weight: 60 },
        { month: '03/01/2024', weight: 90 }, // Highlighted black bar
        { month: '12/12/2024', weight: 62 },
      ]
    },
    documents: [
      { id: "1", name: "Medical Prescription Rules Q3", date: "12/12/2023", size: "PDF", type: "PDF" },
      { id: "2", name: "X-Ray Bones broken - Example", date: "12/12/2023", size: "DOC", type: "DOC" },
    ]
  },
  currentVisit: {
    complaints: ["Fever", "Cough", "Throat Pain"],
    observation: "Patient presented with sustained high fever and persistent cough. Examination reveals inflammation in the throat.",
    labResults: [], // Not shown in main view detail
    examination: {
      doctor: "Dr. Sarah Smith",
      specialty: "General Physician",
      notes: "Physical examination highlights mild inflammation in the pharynx.",
      date: "Today, 10:15 AM"
    }
  }
};
