-- Password Update Script
-- Generated: 2025-11-25T13:02:37.762Z
-- This script updates passwords for users in the user table
-- All passwords are hashed using bcrypt with 12 salt rounds
-- This will also update password_changed_at to force logout all existing sessions

BEGIN;

-- Update passwords and password_changed_at timestamp to invalidate existing sessions
UPDATE user SET password = '$2b$12$8PvIjv2V2xgmnD.dNGkHAORnyCtHKbOuRSu6TRg6fKIwxjw8daLQC', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'SUPER001';
UPDATE user SET password = '$2b$12$NQZXu1Mp71az3Yx/.jDSIuTIZ3rkeTvTGy7iSRPa/qigiNbvKusVC', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER001';
UPDATE user SET password = '$2b$12$s.j9vtBUA05jb3PgVk8pzOlciH9kyMilkfZxcRPd9ghI9slAjOtSy', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER002';
UPDATE user SET password = '$2b$12$gZLMrVmuvu8TXX1We5DGWucptzABqJ5rrhUoy2/zbTwum6/h62RE6', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER003';
UPDATE user SET password = '$2b$12$UZ0ESqcm7V9M7iRsCKiQROysCKWIe9Gu/qH1DPyq/6XrDnBA4Y3U6', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER004';
UPDATE user SET password = '$2b$12$ePT3P6pX5953PHMTnUuAQOdKV724RbjtQaDxkkX/ExVlaQ8nvNjPK', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER005';
UPDATE user SET password = '$2b$12$Ix1JA9W2jg.ptZXZ5kL72OyaOR0pzxGM2soaTvhP88I/LAhLNjK66', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER006';
UPDATE user SET password = '$2b$12$PWpvJlp4/ffcpGORcljn.u9VQ4dhAeWA/mi6a/0kSzz5QoYI2a..i', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER007';
UPDATE user SET password = '$2b$12$hFbrAEE.UlzBEsHPnmtAM.Llu7hXN2aUT2323Qt9E5yEkvETbcNLS', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER008';
UPDATE user SET password = '$2b$12$jNo3TmlCzcb8uRoCcdIhcOaS2CeT6Qb3m9RygGN4ZPjgqtrzSSh46', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'USER009';
UPDATE user SET password = '$2b$12$4WeqhfsNLwV/8kzMxQW5kua/BJdtKMuse2kKGvc9vss1G46T2.EZ.', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'ADMIN001';
UPDATE user SET password = '$2b$12$yEAmZ4mu/AzSzz93A8YHL.ibc8S5PBjBIQkvDwddchJdxccoulIWe', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'TELE001';
UPDATE user SET password = '$2b$12$SuhOqux.HY9eljVFG7IVD.SZ.uHXAZjnFSJiKdNPTw.hauipkGof6', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'TELE002';
UPDATE user SET password = '$2b$12$9OPeG/YzzgS4JtsXcZV0DuxOM.cKjcUJgS1CEu5w2MccSMjJJ8J6a', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '101';
UPDATE user SET password = '$2b$12$o.asB70.g0lwFv2IrwPSJe6M5Qr2L2cw/mew5DsYufFE0Uob/oHjC', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '102';
UPDATE user SET password = '$2b$12$uXcR8f1kVdr9UqnYj/sCUeKVIi9aMeGYYEtroXamtmSK7w0.7ybnK', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '103';
UPDATE user SET password = '$2b$12$4AYISjwLOCigCESi79V5Lek5RuoFXf3yCqI5/g5yagUrfwwy5ICFy', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '291';
UPDATE user SET password = '$2b$12$x/nWuEPyM0TKDdjdJK.TbOmR.sqNWi9iZ9LbjqZGI/WBBzJaYd7S2', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '111';
UPDATE user SET password = '$2b$12$7rmsjlCvoGm1Uo/DSdq5cuE9Kmf1L2xELNBWTw/4BrIDKBcklXowy', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '104';
UPDATE user SET password = '$2b$12$IcXqUy/yAbAuqGYcUEClPOvunwDctvgJEwOp9ipGBRtViu8CLoV2.', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'TELE003';
UPDATE user SET password = '$2b$12$hpZ92Q3kflRIML4bUN2uOe6iZnyHWPjLq.dGPfVnGTeS8krL6/m5e', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '105';
UPDATE user SET password = '$2b$12$.cfyEMZD9a51vNWQeo1dg.Tm64rMStYkJjkQ4MOnMDRkOSSPtf6RW', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '106';
UPDATE user SET password = '$2b$12$ZYP1teOT7yPiNJ3nWp3RhuTHxPe4Bfymk6V5oLENfnWgd.X7vzR1K', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '107';
UPDATE user SET password = '$2b$12$7D7Zg4KLF/OyFdM2XQy.d.MtWD7kB7YPk57MjdYq5gCt7xtA5wCr6', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '108';
UPDATE user SET password = '$2b$12$943OOhdILMJwjk8Mo1s45OidLld3fcngv3wriQs5VBlMZzOc8GbSe', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '109';
UPDATE user SET password = '$2b$12$lFP0inbyqUuqwbNf4vNzseTY0G9h5Skleyk3EaBtIqntlM8UAnXEO', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '110';
UPDATE user SET password = '$2b$12$1TkvRgcTttpqyB/FmGWx4uyZTyYLzWAU1m0HgEhEsbFgkO1TAA86.', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '112';
UPDATE user SET password = '$2b$12$RwTEnuNeqjCEqeRyDfZ3qOR0Wkl7hWcdb15qWNdRTI7roKmb96Tri', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '113';
UPDATE user SET password = '$2b$12$WvJ.zggH0cjDPA46n8piJ.M7D6h5JtyyPZ7jCq3jl8ZRsbQlVgSpG', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '114';
UPDATE user SET password = '$2b$12$EcC/zq0L/VcsaVq2YwMM5u0aAfr/CsrV1Bcj8HzUjN84ECm8zPUY2', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = '115';
UPDATE user SET password = '$2b$12$tqccZXYS8rgotxb8tHzgmezEy97shFWiJ15rC98Hs3oUQd50N543W', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'xyz';
UPDATE user SET password = '$2b$12$ZvnfBpsKWXClb9cq8PoXfeRli.nU.mzvEFL88Iid9C7KPdQw/pdpC', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'test3';
UPDATE user SET password = '$2b$12$3qORtw5erkQq/E2zRf9hWe4VIYnX2f8Yef8DpLT0bNVrLm/o14yZa', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'testagency';
UPDATE user SET password = '$2b$12$y7GnkPYCYv6ZtqQyTbLCk.0maVnvPjghBWzThvAxBnx/uOgFXGIIC', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'dummy';
UPDATE user SET password = '$2b$12$DaeiPbc7Ner3Vo1BA75A8.biioSHu2V4XxTprJApHvMWU/71.mc56', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'anshika21';
UPDATE user SET password = '$2b$12$5t/M7F0dz5lb0i1B.Tc5duZrqBRr3gYMulxp3RRKbrvbyPMqymeMa', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'internalkadence';
UPDATE user SET password = '$2b$12$OHmYZokRF7PFIdqYRuriwOp.n7fggYwwCwGeV2okPzvvusU.t6BFK', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'internalkadence1';
UPDATE user SET password = '$2b$12$MW9JbwrKDAyt6ccpWqE8MOIHi5R6BCCJ3TAH2zx.qqhzPpSL7aw02', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'qwe';
UPDATE user SET password = '$2b$12$Npc9SpKH99IvNRxdCzJviuPE5jiSNOJBqooYkYD/BxlV/gwK9v6qW', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'qwe11';
UPDATE user SET password = '$2b$12$tI3SQQNpsG0T1E4QlJp9MuyLDj/pFD6Pud2jFRHl6vyldfMcvGyDW', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'updated_user';
UPDATE user SET password = '$2b$12$XgqD9KFrQZ4W45NzG/72.OYo1AS7erEMOUMLej3P/sNpEq06wBmDi', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'testdata1';
UPDATE user SET password = '$2b$12$VVAFugGM4RL//wMiXL76GuuNDXd9NQXJ.MksCWW1rjJbTdS2CXeQ2', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'AGENCY001';
UPDATE user SET password = '$2b$12$qSV4pDCRPkmL6tYnFt2ck.FVMUZOr1PET4S6bD6mmvrv6b41WXkje', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'testdb1';
UPDATE user SET password = '$2b$12$omsGKjQHROZSvYVyvUgfaOcfFipHLahesImx/3SVn8mIyMDDNhemW', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'testdatabase';
UPDATE user SET password = '$2b$12$kIVtuGM0rbteO14r9VkozemZVB1Uvx/WMOdd5yU3Z72h3XAeCIK4C', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Anshika_user';
UPDATE user SET password = '$2b$12$bkF3zvh9AwPNd42PUCv3wuDuXfLpZORqq6b0IUyvIHeyG.qFl0In2', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Umang_user';
UPDATE user SET password = '$2b$12$YvRWh602g2EkhPae2hsEF.nZSnvhOm22che9D6wQWlYa.vtD3T8U.', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Ayush_user';
UPDATE user SET password = '$2b$12$dnPkBWfwihurTC5yYYqDa.r1p2Zfe8lJlBNZRn5cbBgrcUL0WOsxS', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'newww';
UPDATE user SET password = '$2b$12$YFfcz9qHh.P5oAu9eoUPjeSDxz4jrpUPJf8EUxFU2gwfvcNSFconO', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Umang';
UPDATE user SET password = '$2b$12$lcEItfNxSVViuBF5T4ORH.Ztd8aj0lCLfPdTLkzEd4SuDYY.pgC5.', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'umang01';
UPDATE user SET password = '$2b$12$4zAxiaqYpAlmqEltN3o2uOsxKDabu8FCHQSCEpGSQHp7dPQ3EUUfq', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Umang2';
UPDATE user SET password = '$2b$12$blF/oVgwL6XEQCPgRUHauOqxLAT0jZttXKP7lT3jxICXi9uisnR1i', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'agent';
UPDATE user SET password = '$2b$12$yqrFDV1Chr5FK4nS/kGVyu9fzjqsudpOxFx5OXuE14WoQy.gsxEvy', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'agent12';
UPDATE user SET password = '$2b$12$6JhXVkl6UZJV/mk45pkB3ewmO71N8zs3b1AB3WTeJ8UBtSxPsHqVe', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'neww1234';
UPDATE user SET password = '$2b$12$izmDMTqz7iGmd4QmpZLwnuiNAzu0HTOhN7aeR8dGoOCE/vYHaIkmO', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Deepti';
UPDATE user SET password = '$2b$12$qRUgQiZQuStJJsf8E/Pwyux/4/nhg9oH5bbTwNqXgFX8sWVT2im.C', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Ajit';
UPDATE user SET password = '$2b$12$Cy46ZpaLIK0fVMwwuBJS/uAneuvr8BL.zH1Rvm4u6OpUxDfOYz.ca', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Abdur';
UPDATE user SET password = '$2b$12$vnIM6hj4lmneLww20RI1HuGRw30WiemNzQiIVxJAx/etXmVwrE7ze', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Sibsankar';
UPDATE user SET password = '$2b$12$cneOHf6anw5bhSa2iMGULebePFyXvPbSX4im6pdgZNSySRiNIQanm', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Bikash';
UPDATE user SET password = '$2b$12$Df2gigtQAfiRkSsCp2XZK.Oc7I3SMAIA86N7hFwiay7hthl1P3J66', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'Dulal';
UPDATE user SET password = '$2b$12$cVWRPma1R0tZWTHTpExkeOMnrXroVS0HXuAtqhXIJEqQ5uxyc.EVe', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'wbtelecaller';
UPDATE user SET password = '$2b$12$i8hpCx3ojO.g/Ylvf3mIb./QeKsjsD3NGU0lPDUz6J4XNYzQN.ik.', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'CAPIQC01';
UPDATE user SET password = '$2b$12$u6ymCv/rDWbmxAeeUIAItudTysV1PumA/YZCeHI.HS2ri8rrOJnNO', password_changed_at = NOW(), updated_at = NOW() WHERE unique_id = 'D0001';

COMMIT;

-- Rollback if needed:
-- ROLLBACK;
