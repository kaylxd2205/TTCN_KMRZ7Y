-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: personal_finance_db
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `backups`
--

DROP TABLE IF EXISTS `backups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `backups` (
  `backup_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `file_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `file_path` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` enum('PENDING','COMPLETED','FAILED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDING',
  PRIMARY KEY (`backup_id`),
  KEY `idx_backups_user_created` (`user_id`,`created_at`),
  CONSTRAINT `fk_backups_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `backups`
--

LOCK TABLES `backups` WRITE;
/*!40000 ALTER TABLE `backups` DISABLE KEYS */;
INSERT INTO `backups` VALUES (1,1,'backup_user1_20261201.sql','backups/user1/backup_user1_20261201.sql','2026-12-16 01:54:04','COMPLETED'),(2,1,'backup_user1_20261215.sql','backups/user1/backup_user1_20261215.sql','2026-12-16 01:54:04','COMPLETED'),(3,2,'backup_user2_20261201.sql','backups/user2/backup_user2_20261201.sql','2026-12-16 01:54:04','COMPLETED'),(4,2,'backup_user2_20261215.sql','backups/user2/backup_user2_20261215.sql','2026-12-16 01:54:04','PENDING');
/*!40000 ALTER TABLE `backups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `budgets`
--

DROP TABLE IF EXISTS `budgets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `budgets` (
  `budget_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `category_id` bigint NOT NULL,
  `period_start` date NOT NULL,
  `period_end` date NOT NULL,
  `limit_amount` decimal(15,2) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`budget_id`),
  KEY `fk_budgets_category` (`category_id`,`user_id`),
  KEY `idx_budgets_user_period` (`user_id`,`period_start`,`period_end`),
  CONSTRAINT `fk_budgets_category` FOREIGN KEY (`category_id`, `user_id`) REFERENCES `categories` (`category_id`, `user_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_budgets_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_budget_amount` CHECK ((`limit_amount` > 0)),
  CONSTRAINT `chk_budget_period` CHECK ((`period_end` >= `period_start`))
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `budgets`
--

LOCK TABLES `budgets` WRITE;
/*!40000 ALTER TABLE `budgets` DISABLE KEYS */;
INSERT INTO `budgets` VALUES (1,1,4,'2026-12-01','2026-12-31',3000000.00,'2026-12-16 01:48:50'),(2,1,5,'2026-12-01','2026-12-31',1000000.00,'2026-12-16 01:48:50'),(3,1,6,'2026-12-01','2026-12-31',2000000.00,'2026-12-16 01:48:50'),(4,1,7,'2026-12-01','2026-12-31',1500000.00,'2026-12-16 01:48:50'),(5,1,8,'2026-12-01','2026-12-31',1000000.00,'2026-12-16 01:48:50'),(6,2,13,'2026-12-01','2026-12-31',2500000.00,'2026-12-16 01:48:50'),(7,2,14,'2026-12-01','2026-12-31',1500000.00,'2026-12-16 01:48:50'),(8,2,15,'2026-12-01','2026-12-31',800000.00,'2026-12-16 01:48:50');
/*!40000 ALTER TABLE `budgets` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `category_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('INCOME','EXPENSE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uq_category_user_id` (`category_id`,`user_id`),
  KEY `fk_categories_user` (`user_id`),
  CONSTRAINT `fk_categories_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES (1,1,'Lương','INCOME',1,'2026-12-16 01:38:09'),(2,1,'Thưởng','INCOME',1,'2026-12-16 01:38:09'),(3,1,'Thu nhập khác','INCOME',1,'2026-12-16 01:38:09'),(4,1,'Ăn uống','EXPENSE',1,'2026-12-16 01:38:09'),(5,1,'Di chuyển','EXPENSE',1,'2026-12-16 01:38:09'),(6,1,'Mua sắm','EXPENSE',1,'2026-12-16 01:38:09'),(7,1,'Hóa đơn','EXPENSE',1,'2026-12-16 01:38:09'),(8,1,'Giải trí','EXPENSE',1,'2026-12-16 01:38:09'),(9,1,'Y tế','EXPENSE',1,'2026-12-16 01:38:09'),(10,1,'Giáo dục','EXPENSE',1,'2026-12-16 01:38:09'),(11,2,'Lương','INCOME',1,'2026-12-16 01:38:09'),(12,2,'Thu nhập khác','INCOME',1,'2026-12-16 01:38:09'),(13,2,'Ăn uống','EXPENSE',1,'2026-12-16 01:38:09'),(14,2,'Mua sắm','EXPENSE',1,'2026-12-16 01:38:09'),(15,2,'Di chuyển','EXPENSE',1,'2026-12-16 01:38:09');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reminders`
--

DROP TABLE IF EXISTS `reminders`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reminders` (
  `reminder_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `due_at` datetime NOT NULL,
  `repeat_rule` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_enabled` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`reminder_id`),
  KEY `idx_reminders_user_due` (`user_id`,`due_at`),
  CONSTRAINT `fk_reminders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reminders`
--

LOCK TABLES `reminders` WRITE;
/*!40000 ALTER TABLE `reminders` DISABLE KEYS */;
INSERT INTO `reminders` VALUES (1,1,'Thanh toán tiền điện','Nhắc nhở thanh toán hóa đơn tiền điện tháng 12','2026-12-20 08:00:00','MONTHLY',1,'2026-12-16 01:54:04','2026-12-16 01:54:04'),(2,1,'Thanh toán tiền Internet','Nhắc nhở thanh toán hóa đơn Internet','2026-12-25 09:00:00','MONTHLY',1,'2026-12-16 01:54:04','2026-12-16 01:54:04'),(3,2,'Thanh toán tiền phòng','Nhắc nhở thanh toán tiền phòng tháng 12','2026-12-28 08:00:00','MONTHLY',1,'2026-12-16 01:54:04','2026-12-16 01:54:04'),(4,2,'Kiểm tra chi tiêu tháng','Tổng kết thu nhập và chi tiêu tháng 12','2026-12-31 20:00:00',NULL,1,'2026-12-16 01:54:04','2026-12-16 01:54:04');
/*!40000 ALTER TABLE `reminders` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `saving_goals`
--

DROP TABLE IF EXISTS `saving_goals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `saving_goals` (
  `goal_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `target_amount` decimal(15,2) NOT NULL,
  `saved_amount` decimal(15,2) NOT NULL DEFAULT '0.00',
  `target_date` date DEFAULT NULL,
  `status` enum('IN_PROGRESS','COMPLETED','CANCELLED') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'IN_PROGRESS',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`goal_id`),
  KEY `idx_goals_user_status` (`user_id`,`status`),
  CONSTRAINT `fk_saving_goals_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_goal_saved` CHECK (((`saved_amount` >= 0) and (`saved_amount` <= `target_amount`))),
  CONSTRAINT `chk_goal_target` CHECK ((`target_amount` > 0))
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `saving_goals`
--

LOCK TABLES `saving_goals` WRITE;
/*!40000 ALTER TABLE `saving_goals` DISABLE KEYS */;
INSERT INTO `saving_goals` VALUES (1,1,'Mua laptop',25000000.00,10000000.00,'2027-06-30','IN_PROGRESS','2026-12-16 01:50:46','2026-12-16 01:50:46'),(2,1,'Du lịch Đà Lạt',8000000.00,3000000.00,'2027-03-31','IN_PROGRESS','2026-12-16 01:50:46','2026-12-16 01:50:46'),(3,2,'Mua điện thoại',15000000.00,5000000.00,'2027-05-31','IN_PROGRESS','2026-12-16 01:50:46','2026-12-16 01:50:46'),(4,2,'Quỹ dự phòng',20000000.00,12000000.00,'2027-12-31','IN_PROGRESS','2026-12-16 01:50:46','2026-12-16 01:50:46');
/*!40000 ALTER TABLE `saving_goals` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `transaction_id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `category_id` bigint NOT NULL,
  `parent_transaction_id` bigint DEFAULT NULL,
  `type` enum('INCOME','EXPENSE') COLLATE utf8mb4_unicode_ci NOT NULL,
  `amount` decimal(15,2) NOT NULL,
  `transaction_date` date NOT NULL,
  `note` text COLLATE utf8mb4_unicode_ci,
  `is_recurring` tinyint(1) NOT NULL DEFAULT '0',
  `recurrence_frequency` enum('DAILY','WEEKLY','MONTHLY','YEARLY') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `recurrence_start_date` date DEFAULT NULL,
  `recurrence_end_date` date DEFAULT NULL,
  `next_execution_date` date DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`transaction_id`),
  UNIQUE KEY `uq_transaction_user_id` (`transaction_id`,`user_id`),
  KEY `fk_transactions_category` (`category_id`,`user_id`),
  KEY `fk_transactions_parent` (`parent_transaction_id`,`user_id`),
  KEY `idx_transactions_user_date` (`user_id`,`transaction_date`),
  KEY `idx_transactions_category` (`category_id`),
  KEY `idx_transactions_parent` (`parent_transaction_id`),
  CONSTRAINT `fk_transactions_category` FOREIGN KEY (`category_id`, `user_id`) REFERENCES `categories` (`category_id`, `user_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_transactions_parent` FOREIGN KEY (`parent_transaction_id`, `user_id`) REFERENCES `transactions` (`transaction_id`, `user_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_transactions_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `chk_transaction_amount` CHECK ((`amount` > 0)),
  CONSTRAINT `chk_transaction_recurring` CHECK ((((`is_recurring` = true) and (`recurrence_frequency` is not null) and (`recurrence_start_date` is not null) and (`next_execution_date` is not null)) or ((`is_recurring` = false) and (`recurrence_frequency` is null) and (`recurrence_start_date` is null) and (`recurrence_end_date` is null) and (`next_execution_date` is null))))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (1,1,1,NULL,'INCOME',12000000.00,'2026-12-01','Nhận lương tháng 12',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(2,1,2,NULL,'INCOME',2000000.00,'2026-12-05','Thưởng cuối năm',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(3,1,4,NULL,'EXPENSE',2500000.00,'2026-12-06','Chi phí ăn uống',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(4,1,5,NULL,'EXPENSE',800000.00,'2026-12-08','Chi phí đi lại',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(5,1,6,NULL,'EXPENSE',1500000.00,'2026-12-10','Mua sắm cá nhân',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(6,1,7,NULL,'EXPENSE',1200000.00,'2026-12-12','Thanh toán hóa đơn điện nước',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(7,2,11,NULL,'INCOME',10000000.00,'2026-12-01','Nhận lương tháng 12',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(8,2,13,NULL,'EXPENSE',1800000.00,'2026-12-07','Chi phí ăn uống',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(9,2,14,NULL,'EXPENSE',900000.00,'2026-12-11','Mua sắm cá nhân',0,NULL,NULL,NULL,NULL,'2026-12-16 01:40:04','2026-12-16 01:40:04'),(10,1,7,NULL,'EXPENSE',1200000.00,'2026-12-01','Hóa đơn điện nước định kỳ hàng tháng',1,'MONTHLY','2026-12-01','2027-12-01','2027-01-01','2026-12-16 01:40:04','2026-12-16 01:40:04');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` bigint NOT NULL AUTO_INCREMENT,
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `display_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `default_currency` char(3) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'VND',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'nguyenvana','vana@gmail.com','$2b$10$sample_hash_user_a','Nguyễn Văn A','VND','2026-12-16 01:33:40','2026-12-16 01:33:40',1),(2,'tranthib','thib@gmail.com','$2b$10$sample_hash_user_b','Trần Thị B','VND','2026-12-16 01:33:40','2026-12-16 01:33:40',1);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-16  2:01:29
