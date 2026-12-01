-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               8.4.3 - MySQL Community Server - GPL
-- Server OS:                    Win64
-- HeidiSQL Version:             12.8.0.6908
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

-- Dumping structure for table db_digital_balance.challenges
CREATE TABLE IF NOT EXISTS `challenges` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `xp_reward` int NOT NULL DEFAULT '30',
  `target_days` int NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table db_digital_balance.challenges: ~0 rows (approximately)
INSERT INTO `challenges` (`id`, `title`, `description`, `xp_reward`, `target_days`, `created_at`) VALUES
	(1, 'NO GADGET BEFORE SLEEP', 'JANGAN MAIN GADGET SEBELUM TIDUR', 50, 1, '2026-12-01 15:38:46');

-- Dumping structure for table db_digital_balance.educations
CREATE TABLE IF NOT EXISTS `educations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Umum',
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_addiction_warning` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table db_digital_balance.educations: ~0 rows (approximately)
INSERT INTO `educations` (`id`, `title`, `category`, `content`, `is_addiction_warning`, `created_at`) VALUES
	(1, 'Gadget dan Kesehatan Mental', 'Kesehatan Mental', 'Realitas Penggunaan Gadget\nFungsi gadget tidak lagi sekadar sebagai alat komunikasi. Kini gadget menjadi asisten pribadi yang serba tahu, bank, kantor berjalan, toko serba ada, taman bermain, penunjuk jalan, pencari teman kencan, bahkan menjadi panggung kehidupan virtual pemilik akun media sosial.\n\n\n\nTeknologi suara, layar dan kamera gadget yang mutakhir, menunjang para pemilik akun untuk berlomba menyajikan cuplikan kehidupan pribadi dan secara konsisten mengumbar seluruh isi pikirannya melalui media sosial.\n\n\n\nBanyak pemilik akun yang sudah tak lagi memikirkan dampak dan manfaat bagi para pemirsanya, semata-mata untuk memenuhi dahaga untuk tetap eksis. Setiap denting notifikasi menjadi lonceng Pavlov pada reward system kita, menantikan “likes”, foto, komentar, “smiles”, dan lainnya.\n\n\n\nPadahal, apabila digunakan secara proporsional dan efisien, sesungguhnya gadget bisa mempercepat dan meningkatkan kinerja dan performa kita dalam beraktivitas sehari-hari.\n\n\n\nNamun sebaliknya, bila daya tarik dan kehebatan unsur hiburan virtual di dalamnya membuat kita adiktif, maka yang terjadi adalah menurunnya kualitas hidup seiring dengan munculnya berbagai gangguan fisik, seperti sindrom text neck, obesitas, sindrom carpal tunnel, gangguan penglihatan, dan lainnya.\n\n\n\nTak hanya gangguan fisik, gangguan mental pun mengancam, seperti hanyut dalam dunia virtual, gangguan pola tidur, gangguan konsentrasi, kecemasan, bahkan depresi, hingga gangguan sosial, seperti masalah di pekerjaan, hubungan dengan keluarga, cyber-bullying, dan lainnya.\n\n\n\nMenjadi suatu pemandangan yang umum saat kita masuk ke dalam lift, nyaris semua penumpang lift sedang mengeluarkan smartphone untuk sekadar scrolling konten terbaru dalam akun media sosial.\n\n\n\nSebagian malah sudah terhipnotis dengan layar gadget mereka saat berjalan masuk ke dalam lift, dan lupa menekan tombol lantai destinasi mereka. Keluarga yang sedang menyantap makan malam, sambil sibuk dengan gadgetnya masing-masing - jangankan berkomunikasi - mereka bahkan tidak sepenuhnya menyadari apa yang sedang dimakan.\n\n\n\nContoh yang paling ekstrem, ketika melihat seorang anak balita yang asyik bermain dengan tablet miliknya, dan menjadi tantrum ketika tablet tersebut diambil oleh orang tuanya. Ironisnya, orang tua malah bangga karena balita mereka “sudah pintar” mengoperasikan gadget dan mampu duduk berjam-jam memainkannya.\n\n\n\nPenelitian Gadget\nPenelitian yang dilakukan pada hampir 200 remaja di Korea yang dipresentasikan pada pertemuan tahunan American Psychiatric Association pada 2013 menunjukkan bahwa mereka yang menggunakan smartphone secara berlebihan akan memperlihatkan lebih banyak perilaku yang problematik, termasuk adanya keluhan-keluhan fisik, gangguan atensi, atau konsentrasi dan agresivitas, bila dibandingkan dengan yang tidak menggunakan gadget secara berlebihan.\n\n\n\nPenelitian tersebut juga menyebutkan bahwa, semakin adiktif seorang remaja terhadap gadget, maka akan semakin banyak dan parah gejala-gejala yang diperlihatkan.\n\n\n\nJumlah remaja yang mengalami adiksi terhadap smartphone semakin bertambah, karena popularitasnya sebagai tren sosial yang tidak dapat dihindari. Semakin muda usia seorang anak, semakin rentan terhadap kemungkinan adiksi.\n\n\n\nPenggunaan smartphone di kalangan anak dan remaja, usia 5 – 19 tahun di Korea meningkat tajam dari 7,5 persen pada 2009 menjadi 67 persen pada 2012.\n\n\n\nBerbagai fungsi smartphone, seperti internet, game online, kamera, dan terutama media sosial memberikan kontribusi yang besar terhadap timbulnya adiksi.\n\n\n\nBerdasarkan laporan dari Seoul Metropolitan Office of Education, tidak kurang dari 6,5 persen remaja Korea mengategorikan dirinya telah menggunakan smartphone secara berlebihan.\n\n\n\nBerdasarkan survei yang dilakukan oleh Korean Youth Counselling and Welfare Institute, 41,3 persen remaja mengalami kecanduan game, 12 persen melaporkan adanya perilaku abnormal saat kehilangan smartphone mereka, 9.3 persen berkonflik dengan orang tua, dan 9 persen menggunakan smartphone mereka untuk mengunduh material pornografi. \n\n\n\nDi Indonesia sendiri, sudah semakin banyak kasus adiksi game online yang terpaksa harus menjalani perawatan di rumah sakit jiwa di berbagai kota, seperti Palembang, Semarang, dan Solo.\n\n\n\nMenurut pemberitaan di media online, hasil pemeriksaan tim medis menyatakan masalah kejiwaan yang dialami anak-anak ini disebabkan penggunaan gawai yang berlebihan. Rata-rata pasien kecanduan mulai dari game online, browsing internet, dan sejumlah aplikasi lainnya.', 0, '2026-12-01 15:38:14');

-- Dumping structure for table db_digital_balance.sas_assessments
CREATE TABLE IF NOT EXISTS `sas_assessments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `total_score` int NOT NULL,
  `category` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `answers_json` json NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `sas_assessments_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table db_digital_balance.sas_assessments: ~0 rows (approximately)
INSERT INTO `sas_assessments` (`id`, `user_id`, `total_score`, `category`, `answers_json`, `created_at`) VALUES
	(1, 2, 30, '30 Poin (Normal)', '{"q1": "3", "q2": "3", "q3": "3", "q4": "3", "q5": "3", "q6": "3", "q7": "3", "q8": "3", "q9": "3", "q10": "3"}', '2026-12-01 15:39:20');

-- Dumping structure for table db_digital_balance.screen_logs
CREATE TABLE IF NOT EXISTS `screen_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `log_date` date NOT NULL,
  `week_period` varchar(10) COLLATE utf8mb4_unicode_ci NOT NULL,
  `duration_hours` decimal(4,1) NOT NULL,
  `is_healthy` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_date` (`user_id`,`log_date`),
  CONSTRAINT `screen_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table db_digital_balance.screen_logs: ~0 rows (approximately)
INSERT INTO `screen_logs` (`id`, `user_id`, `log_date`, `week_period`, `duration_hours`, `is_healthy`, `created_at`) VALUES
	(1, 2, '2026-11-30', '2026-W49', 2.0, 1, '2026-12-01 15:39:31'),
	(2, 2, '2026-12-01', '2026-W49', 2.0, 1, '2026-12-01 15:39:41'),
	(3, 2, '2026-12-02', '2026-W49', 4.0, 0, '2026-12-01 15:39:51'),
	(4, 2, '2026-12-03', '2026-W49', 2.0, 1, '2026-12-01 15:40:01'),
	(6, 2, '2026-12-04', '2026-W49', 4.0, 0, '2026-12-01 16:15:43');

-- Dumping structure for table db_digital_balance.users
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('user','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
  `streak_count` int NOT NULL DEFAULT '0',
  `xp_points` int NOT NULL DEFAULT '0',
  `last_log_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table db_digital_balance.users: ~2 rows (approximately)
INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `streak_count`, `xp_points`, `last_log_date`, `created_at`) VALUES
	(1, 'Administrator', 'admin@digitalbalance.id', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 0, 0, NULL, '2026-12-01 15:24:06'),
	(2, 'Yoga', 'yogawinata29@gmail.com', '$2y$10$AOCPl8HHZjY9B1tOeDmeQ.omghoXhSnaTJMJUj4B8W.3HNJmMFuGK', 'user', 0, 80, '2026-12-04', '2026-12-01 15:39:17');

-- Dumping structure for table db_digital_balance.user_challenges
CREATE TABLE IF NOT EXISTS `user_challenges` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `challenge_id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `xp_earned` int NOT NULL DEFAULT '30',
  `completed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_user_challenge` (`user_id`,`challenge_id`),
  CONSTRAINT `user_challenges_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dumping data for table db_digital_balance.user_challenges: ~0 rows (approximately)
INSERT INTO `user_challenges` (`id`, `user_id`, `challenge_id`, `xp_earned`, `completed_at`) VALUES
	(1, 2, '1', 50, '2026-12-01 15:40:31');

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
