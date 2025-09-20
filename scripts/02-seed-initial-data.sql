-- Seeding initial data for quiz categories and sample questions
-- Insert quiz categories
INSERT INTO quiz_categories (name, description) VALUES
('Phishing', 'Learn to identify and avoid phishing attacks'),
('Password Security', 'Best practices for creating and managing secure passwords'),
('Malware Protection', 'Understanding and preventing malware infections'),
('Social Engineering', 'Recognizing social engineering tactics'),
('Data Privacy', 'Protecting personal and sensitive information'),
('Network Security', 'Securing your network connections and communications');

-- Insert sample quiz questions for Phishing category
INSERT INTO quiz_questions (category_id, question_text, question_text_hi, difficulty_level) VALUES
(1, 'What is the most common sign of a phishing email?', 'फ़िशिंग ईमेल का सबसे आम संकेत क्या है?', 1),
(1, 'Which of the following URLs is most likely to be suspicious?', 'निम्नलिखित में से कौन सा URL संदिग्ध होने की सबसे अधिक संभावना है?', 2),
(1, 'What should you do if you receive a suspicious email asking for personal information?', 'यदि आपको व्यक्तिगत जानकारी मांगने वाला संदिग्ध ईमेल मिले तो आपको क्या करना चाहिए?', 1);

-- Insert options for first phishing question
INSERT INTO quiz_options (question_id, option_text, option_text_hi, is_correct) VALUES
(1, 'Urgent language and threats', 'तत्काल भाषा और धमकियां', true),
(1, 'Professional email signature', 'पेशेवर ईमेल हस्ताक्षर', false),
(1, 'Proper grammar and spelling', 'उचित व्याकरण और वर्तनी', false),
(1, 'Company logo present', 'कंपनी का लोगो मौजूद', false);

-- Insert sample security tips
INSERT INTO security_tips (title, title_hi, content, content_hi, category) VALUES
('Use Strong Passwords', 'मजबूत पासवर्ड का उपयोग करें', 
 'Create passwords with at least 12 characters, including uppercase, lowercase, numbers, and symbols.',
 'कम से कम 12 अक्षरों के साथ पासवर्ड बनाएं, जिसमें बड़े अक्षर, छोटे अक्षर, संख्याएं और प्रतीक शामिल हों।',
 'password_security'),
('Enable Two-Factor Authentication', 'दो-कारक प्रमाणीकरण सक्षम करें',
 'Add an extra layer of security to your accounts by enabling 2FA wherever possible.',
 'जहां भी संभव हो 2FA सक्षम करके अपने खातों में सुरक्षा की एक अतिरिक्त परत जोड़ें।',
 'authentication'),
('Keep Software Updated', 'सॉफ्टवेयर को अपडेट रखें',
 'Regularly update your operating system, browsers, and applications to patch security vulnerabilities.',
 'सुरक्षा कमजोरियों को ठीक करने के लिए नियमित रूप से अपने ऑपरेटिंग सिस्टम, ब्राउज़र और एप्लिकेशन को अपडेट करें।',
 'system_security');
