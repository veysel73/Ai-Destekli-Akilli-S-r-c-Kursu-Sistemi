/* Rota Sürücü Kursu - SürücüDB2 idempotent SQL Server şeması */
IF DB_ID(N'SürücüDB2') IS NULL
BEGIN
    CREATE DATABASE [SürücüDB2];
END;
GO

USE [SürücüDB2];
GO

SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

/* 1. Roller */
IF OBJECT_ID(N'dbo.Roller', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Roller (
        RolID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Roller PRIMARY KEY,
        RolAdi NVARCHAR(80) NOT NULL CONSTRAINT UQ_Roller_RolAdi UNIQUE,
        YetkilerMetni NVARCHAR(MAX) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Roller_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
END;
GO

/* 2. Kullanicilar */
IF OBJECT_ID(N'dbo.Kullanicilar', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Kullanicilar (
        KullaniciID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Kullanicilar PRIMARY KEY,
        RolID INT NOT NULL CONSTRAINT FK_Kullanicilar_Roller FOREIGN KEY REFERENCES dbo.Roller(RolID),
        AdSoyad NVARCHAR(240) NOT NULL,
        Eposta NVARCHAR(300) NOT NULL CONSTRAINT UQ_Kullanicilar_Eposta UNIQUE,
        Telefon NVARCHAR(60) NULL,
        Gorev NVARCHAR(160) NULL,
        SifreHash NVARCHAR(500) NOT NULL,
        ProfilFotografiYolu NVARCHAR(600) NULL,
        Durum NVARCHAR(40) NOT NULL CONSTRAINT DF_Kullanicilar_Durum DEFAULT N'Aktif',
        SonGirisTarihi DATETIME2(0) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Kullanicilar_OlusturmaTarihi DEFAULT SYSUTCDATETIME(),
        GuncellemeTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Kullanicilar_GuncellemeTarihi DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_Kullanicilar_Durum CHECK (Durum IN (N'Aktif', N'Pasif'))
    );
END;
GO

/* 3. KullaniciOturumlari */
IF OBJECT_ID(N'dbo.KullaniciOturumlari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.KullaniciOturumlari (
        OturumID UNIQUEIDENTIFIER NOT NULL CONSTRAINT PK_KullaniciOturumlari PRIMARY KEY DEFAULT NEWID(),
        KullaniciID INT NOT NULL CONSTRAINT FK_KullaniciOturumlari_Kullanicilar FOREIGN KEY REFERENCES dbo.Kullanicilar(KullaniciID),
        OturumAnahtari NVARCHAR(256) NOT NULL CONSTRAINT UQ_KullaniciOturumlari_Anahtar UNIQUE,
        BeniHatirla BIT NOT NULL CONSTRAINT DF_KullaniciOturumlari_BeniHatirla DEFAULT 0,
        IPAdresi NVARCHAR(64) NULL,
        BitisTarihi DATETIME2(0) NOT NULL,
        SifreSifirlamaKodu NVARCHAR(120) NULL,
        AktifMi BIT NOT NULL CONSTRAINT DF_KullaniciOturumlari_AktifMi DEFAULT 1,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_KullaniciOturumlari_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_KullaniciOturumlari_Kullanici ON dbo.KullaniciOturumlari(KullaniciID, AktifMi);
END;
GO

/* 4. SistemAyarlari */
IF OBJECT_ID(N'dbo.SistemAyarlari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.SistemAyarlari (
        AyarID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_SistemAyarlari PRIMARY KEY,
        KursAdi NVARCHAR(300) NOT NULL,
        Telefon NVARCHAR(60) NULL,
        Adres NVARCHAR(600) NULL,
        VarsayilanDersSuresiDakika INT NOT NULL CONSTRAINT DF_SistemAyarlari_DersSuresi DEFAULT 50,
        ParaBirimi NVARCHAR(60) NOT NULL CONSTRAINT DF_SistemAyarlari_ParaBirimi DEFAULT N'Türk Lirası (₺)',
        SaatDilimi NVARCHAR(120) NOT NULL CONSTRAINT DF_SistemAyarlari_SaatDilimi DEFAULT N'Europe/Istanbul',
        BildirimYeniKursiyer BIT NOT NULL CONSTRAINT DF_SistemAyarlari_YeniKursiyer DEFAULT 1,
        BildirimGecikmisTaksit BIT NOT NULL CONSTRAINT DF_SistemAyarlari_GecikmisTaksit DEFAULT 1,
        BildirimYeniTalep BIT NOT NULL CONSTRAINT DF_SistemAyarlari_YeniTalep DEFAULT 1,
        BildirimAracBakimi BIT NOT NULL CONSTRAINT DF_SistemAyarlari_AracBakimi DEFAULT 1,
        BildirimSinavSonucu BIT NOT NULL CONSTRAINT DF_SistemAyarlari_SinavSonucu DEFAULT 1,
        GuncellemeTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_SistemAyarlari_GuncellemeTarihi DEFAULT SYSUTCDATETIME()
    );
END;
GO

/* 5. Egitmenler */
IF OBJECT_ID(N'dbo.Egitmenler', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Egitmenler (
        EgitmenID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Egitmenler PRIMARY KEY,
        AdSoyad NVARCHAR(240) NOT NULL,
        Telefon NVARCHAR(60) NULL,
        Eposta NVARCHAR(300) NULL,
        Adres NVARCHAR(600) NULL,
        MeslekiBilgiler NVARCHAR(1000) NULL,
        EhliyetYetkinlikleri NVARCHAR(200) NOT NULL CONSTRAINT DF_Egitmenler_Yetkinlik DEFAULT N'B · Manuel',
        IseBaslamaTarihi DATE NULL,
        CalismaSaatleri NVARCHAR(80) NOT NULL CONSTRAINT DF_Egitmenler_CalismaSaatleri DEFAULT N'09:00–17:00',
        CalismaDurumu NVARCHAR(60) NOT NULL CONSTRAINT DF_Egitmenler_CalismaDurumu DEFAULT N'Görevde',
        AvatarRengi NVARCHAR(40) NOT NULL CONSTRAINT DF_Egitmenler_AvatarRengi DEFAULT N'avatar-sky',
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Egitmenler_OlusturmaTarihi DEFAULT SYSUTCDATETIME(),
        GuncellemeTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Egitmenler_GuncellemeTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_Egitmenler_Durum ON dbo.Egitmenler(CalismaDurumu, AdSoyad);
END;
GO

/* 6. EgitmenMusaitlikleri */
IF OBJECT_ID(N'dbo.EgitmenMusaitlikleri', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.EgitmenMusaitlikleri (
        MusaitlikID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_EgitmenMusaitlikleri PRIMARY KEY,
        EgitmenID INT NOT NULL CONSTRAINT FK_EgitmenMusaitlikleri_Egitmenler FOREIGN KEY REFERENCES dbo.Egitmenler(EgitmenID),
        GunVeyaTarihTuru NVARCHAR(30) NOT NULL CONSTRAINT CK_EgitmenMusaitlikleri_Tur CHECK (GunVeyaTarihTuru IN (N'HaftalikPlan', N'IzinGunu')),
        HaftaninGunu TINYINT NULL CONSTRAINT CK_EgitmenMusaitlikleri_Gun CHECK (HaftaninGunu IS NULL OR HaftaninGunu BETWEEN 1 AND 7),
        OzelTarih DATE NULL,
        BaslangicSaati TIME(0) NULL,
        BitisSaati TIME(0) NULL,
        Durum NVARCHAR(40) NOT NULL CONSTRAINT DF_EgitmenMusaitlikleri_Durum DEFAULT N'Müsait',
        Aciklama NVARCHAR(400) NULL
    );
    CREATE INDEX IX_EgitmenMusaitlikleri_Egitmen ON dbo.EgitmenMusaitlikleri(EgitmenID, OzelTarih);
END;
GO

/* 7. Kursiyerler */
IF OBJECT_ID(N'dbo.Kursiyerler', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Kursiyerler (
        KursiyerID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Kursiyerler PRIMARY KEY,
        Ad NVARCHAR(120) NOT NULL,
        Soyad NVARCHAR(120) NOT NULL,
        TCKimlikNo NVARCHAR(40) NULL,
        DogumTarihi DATE NULL,
        Telefon NVARCHAR(60) NULL,
        Eposta NVARCHAR(300) NULL,
        Adres NVARCHAR(600) NULL,
        EhliyetSinifi NVARCHAR(20) NOT NULL CONSTRAINT DF_Kursiyerler_EhliyetSinifi DEFAULT N'B',
        KayitTarihi DATE NOT NULL CONSTRAINT DF_Kursiyerler_KayitTarihi DEFAULT CAST(GETDATE() AS DATE),
        KayitNumarasi NVARCHAR(30) NOT NULL CONSTRAINT UQ_Kursiyerler_KayitNumarasi UNIQUE,
        KursUcreti DECIMAL(10,2) NOT NULL CONSTRAINT DF_Kursiyerler_KursUcreti DEFAULT 24000.00,
        AtananEgitmenID INT NULL CONSTRAINT FK_Kursiyerler_Egitmenler FOREIGN KEY REFERENCES dbo.Egitmenler(EgitmenID),
        EgitimDurumu NVARCHAR(80) NOT NULL CONSTRAINT DF_Kursiyerler_EgitimDurumu DEFAULT N'Yeni kayıt',
        TeorikDersSaati INT NOT NULL CONSTRAINT DF_Kursiyerler_TeorikDersSaati DEFAULT 0,
        HedefDireksiyonDersSayisi INT NOT NULL CONSTRAINT DF_Kursiyerler_HedefDers DEFAULT 14,
        Aciklama NVARCHAR(1000) NULL,
        AvatarRengi NVARCHAR(40) NOT NULL CONSTRAINT DF_Kursiyerler_AvatarRengi DEFAULT N'avatar-sky',
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Kursiyerler_OlusturmaTarihi DEFAULT SYSUTCDATETIME(),
        GuncellemeTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Kursiyerler_GuncellemeTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE UNIQUE INDEX UX_Kursiyerler_TCKimlikNo ON dbo.Kursiyerler(TCKimlikNo) WHERE TCKimlikNo IS NOT NULL;
    CREATE INDEX IX_Kursiyerler_EgitimDurumu ON dbo.Kursiyerler(EgitimDurumu, KayitTarihi DESC);
END;
GO

/* 8. KursiyerBelgeleri */
IF OBJECT_ID(N'dbo.KursiyerBelgeleri', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.KursiyerBelgeleri (
        BelgeID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_KursiyerBelgeleri PRIMARY KEY,
        KursiyerID INT NOT NULL CONSTRAINT FK_KursiyerBelgeleri_Kursiyerler FOREIGN KEY REFERENCES dbo.Kursiyerler(KursiyerID),
        BelgeTuru NVARCHAR(120) NOT NULL,
        DosyaAdi NVARCHAR(260) NULL,
        DosyaYolu NVARCHAR(600) NULL,
        BelgeDurumu NVARCHAR(40) NOT NULL CONSTRAINT DF_KursiyerBelgeleri_Durum DEFAULT N'Eksik',
        YuklenmeTarihi DATETIME2(0) NULL,
        Aciklama NVARCHAR(500) NULL
    );
    CREATE INDEX IX_KursiyerBelgeleri_Kursiyer ON dbo.KursiyerBelgeleri(KursiyerID, BelgeDurumu);
END;
GO

/* 9. Araclar */
IF OBJECT_ID(N'dbo.Araclar', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Araclar (
        AracID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Araclar PRIMARY KEY,
        Plaka NVARCHAR(40) NOT NULL CONSTRAINT UQ_Araclar_Plaka UNIQUE,
        Marka NVARCHAR(120) NOT NULL,
        Model NVARCHAR(120) NOT NULL,
        ModelYili INT NULL,
        VitesTipi NVARCHAR(40) NOT NULL CONSTRAINT DF_Araclar_VitesTipi DEFAULT N'Manuel',
        AracDurumu NVARCHAR(60) NOT NULL CONSTRAINT DF_Araclar_AracDurumu DEFAULT N'Aktif',
        SigortaBitisTarihi DATE NULL,
        MuayeneTarihi DATE NULL,
        SonBakimTarihi DATE NULL,
        SonrakiBakimTarihi DATE NULL,
        AtananEgitmenID INT NULL CONSTRAINT FK_Araclar_Egitmenler FOREIGN KEY REFERENCES dbo.Egitmenler(EgitmenID),
        AvatarRengi NVARCHAR(40) NOT NULL CONSTRAINT DF_Araclar_AvatarRengi DEFAULT N'avatar-lilac',
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Araclar_OlusturmaTarihi DEFAULT SYSUTCDATETIME(),
        GuncellemeTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Araclar_GuncellemeTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_Araclar_Durum ON dbo.Araclar(AracDurumu, SonrakiBakimTarihi);
END;
GO

/* 10. AracBakimVeGiderleri */
IF OBJECT_ID(N'dbo.AracBakimVeGiderleri', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.AracBakimVeGiderleri (
        BakimGiderID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_AracBakimVeGiderleri PRIMARY KEY,
        AracID INT NOT NULL CONSTRAINT FK_AracBakimVeGiderleri_Araclar FOREIGN KEY REFERENCES dbo.Araclar(AracID),
        IslemTuru NVARCHAR(80) NOT NULL,
        IslemTarihi DATE NOT NULL,
        Tutar DECIMAL(10,2) NOT NULL,
        Kilometre INT NULL,
        SonrakiBakimTarihi DATE NULL,
        Aciklama NVARCHAR(600) NULL,
        BelgeYolu NVARCHAR(600) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_AracBakimVeGiderleri_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_AracBakimVeGiderleri_AracTarih ON dbo.AracBakimVeGiderleri(AracID, IslemTarihi DESC);
END;
GO

/* 11. DireksiyonDersleri */
IF OBJECT_ID(N'dbo.DireksiyonDersleri', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.DireksiyonDersleri (
        DersID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_DireksiyonDersleri PRIMARY KEY,
        KursiyerID INT NOT NULL CONSTRAINT FK_DireksiyonDersleri_Kursiyerler FOREIGN KEY REFERENCES dbo.Kursiyerler(KursiyerID),
        EgitmenID INT NOT NULL CONSTRAINT FK_DireksiyonDersleri_Egitmenler FOREIGN KEY REFERENCES dbo.Egitmenler(EgitmenID),
        AracID INT NULL CONSTRAINT FK_DireksiyonDersleri_Araclar FOREIGN KEY REFERENCES dbo.Araclar(AracID),
        DersTarihi DATE NOT NULL,
        BaslangicSaati TIME(0) NOT NULL,
        BitisSaati TIME(0) NOT NULL,
        DersKonusu NVARCHAR(300) NOT NULL CONSTRAINT DF_DireksiyonDersleri_Konu DEFAULT N'Direksiyon dersi',
        Konum NVARCHAR(240) NULL CONSTRAINT DF_DireksiyonDersleri_Konum DEFAULT N'Sürücü kursu önü',
        DersDurumu NVARCHAR(60) NOT NULL CONSTRAINT DF_DireksiyonDersleri_Durum DEFAULT N'Planlandı',
        Aciklama NVARCHAR(1000) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_DireksiyonDersleri_OlusturmaTarihi DEFAULT SYSUTCDATETIME(),
        GuncellemeTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_DireksiyonDersleri_GuncellemeTarihi DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_DireksiyonDersleri_Saat CHECK (BitisSaati > BaslangicSaati)
    );
    CREATE INDEX IX_DireksiyonDersleri_TarihEgitmen ON dbo.DireksiyonDersleri(DersTarihi, EgitmenID, BaslangicSaati);
    CREATE INDEX IX_DireksiyonDersleri_TarihArac ON dbo.DireksiyonDersleri(DersTarihi, AracID, BaslangicSaati);
END;
GO

/* 12. RandevuTalepleri */
IF OBJECT_ID(N'dbo.RandevuTalepleri', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.RandevuTalepleri (
        TalepID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_RandevuTalepleri PRIMARY KEY,
        KursiyerID INT NOT NULL CONSTRAINT FK_RandevuTalepleri_Kursiyerler FOREIGN KEY REFERENCES dbo.Kursiyerler(KursiyerID),
        EgitmenID INT NOT NULL CONSTRAINT FK_RandevuTalepleri_Egitmenler FOREIGN KEY REFERENCES dbo.Egitmenler(EgitmenID),
        AracID INT NULL CONSTRAINT FK_RandevuTalepleri_Araclar FOREIGN KEY REFERENCES dbo.Araclar(AracID),
        TalepEdilenTarih DATE NOT NULL,
        TalepEdilenSaat TIME(0) NOT NULL,
        DersKonusu NVARCHAR(300) NOT NULL,
        Durum NVARCHAR(60) NOT NULL CONSTRAINT DF_RandevuTalepleri_Durum DEFAULT N'Uygunluk kontrolü',
        RetNedeni NVARCHAR(1000) NULL,
        OlusturulanDersID INT NULL CONSTRAINT FK_RandevuTalepleri_DireksiyonDersleri FOREIGN KEY REFERENCES dbo.DireksiyonDersleri(DersID),
        InceleyenKullaniciID INT NULL CONSTRAINT FK_RandevuTalepleri_Kullanicilar FOREIGN KEY REFERENCES dbo.Kullanicilar(KullaniciID),
        IncelemeTarihi DATETIME2(0) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_RandevuTalepleri_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_RandevuTalepleri_Durum ON dbo.RandevuTalepleri(Durum, TalepEdilenTarih);
END;
GO

/* 13. TaksitPlanlari */
IF OBJECT_ID(N'dbo.TaksitPlanlari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.TaksitPlanlari (
        TaksitID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_TaksitPlanlari PRIMARY KEY,
        KursiyerID INT NOT NULL CONSTRAINT FK_TaksitPlanlari_Kursiyerler FOREIGN KEY REFERENCES dbo.Kursiyerler(KursiyerID),
        TaksitNo INT NOT NULL,
        ToplamTaksitSayisi INT NOT NULL,
        VadeTarihi DATE NOT NULL,
        TaksitTutari DECIMAL(10,2) NOT NULL,
        OdenenTutar DECIMAL(10,2) NOT NULL CONSTRAINT DF_TaksitPlanlari_Odenen DEFAULT 0,
        TaksitDurumu NVARCHAR(40) NOT NULL CONSTRAINT DF_TaksitPlanlari_Durum DEFAULT N'Bekliyor',
        Aciklama NVARCHAR(400) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_TaksitPlanlari_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_TaksitPlanlari_VadeDurum ON dbo.TaksitPlanlari(TaksitDurumu, VadeTarihi);
END;
GO

/* 14. Odemeler */
IF OBJECT_ID(N'dbo.Odemeler', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Odemeler (
        OdemeID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Odemeler PRIMARY KEY,
        KursiyerID INT NOT NULL CONSTRAINT FK_Odemeler_Kursiyerler FOREIGN KEY REFERENCES dbo.Kursiyerler(KursiyerID),
        TaksitID INT NULL CONSTRAINT FK_Odemeler_TaksitPlanlari FOREIGN KEY REFERENCES dbo.TaksitPlanlari(TaksitID),
        Tutar DECIMAL(10,2) NOT NULL,
        OdemeTarihi DATE NOT NULL,
        OdemeYontemi NVARCHAR(80) NOT NULL,
        OdemeDurumu NVARCHAR(60) NOT NULL CONSTRAINT DF_Odemeler_Durum DEFAULT N'Tahsil edildi',
        Aciklama NVARCHAR(600) NULL,
        BelgeYolu NVARCHAR(600) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Odemeler_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_Odemeler_Tarih ON dbo.Odemeler(OdemeTarihi DESC, OdemeDurumu);
END;
GO

/* 15. Giderler */
IF OBJECT_ID(N'dbo.Giderler', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Giderler (
        GiderID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Giderler PRIMARY KEY,
        Kategori NVARCHAR(80) NOT NULL,
        GiderTarihi DATE NOT NULL,
        IlgiliAracID INT NULL CONSTRAINT FK_Giderler_Araclar FOREIGN KEY REFERENCES dbo.Araclar(AracID),
        IlgiliEgitmenID INT NULL CONSTRAINT FK_Giderler_Egitmenler FOREIGN KEY REFERENCES dbo.Egitmenler(EgitmenID),
        IlgiliKisiVeyaKurum NVARCHAR(200) NULL,
        OdemeYontemi NVARCHAR(80) NULL,
        Tutar DECIMAL(10,2) NOT NULL,
        Aciklama NVARCHAR(600) NULL,
        FisFaturaYolu NVARCHAR(600) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Giderler_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_Giderler_TarihKategori ON dbo.Giderler(GiderTarihi DESC, Kategori);
END;
GO

/* 16. FinansalTahminler */
IF OBJECT_ID(N'dbo.FinansalTahminler', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.FinansalTahminler (
        TahminID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_FinansalTahminler PRIMARY KEY,
        DonemYil INT NOT NULL,
        DonemAy TINYINT NOT NULL CONSTRAINT CK_FinansalTahminler_Ay CHECK (DonemAy BETWEEN 1 AND 12),
        TahminiGelir DECIMAL(12,2) NOT NULL,
        TahminiGider DECIMAL(12,2) NOT NULL,
        TahminiNetKar DECIMAL(12,2) NOT NULL,
        GuvenAraligiYuzde TINYINT NULL,
        AnalizNotu NVARCHAR(MAX) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_FinansalTahminler_OlusturmaTarihi DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_FinansalTahminler_Donem UNIQUE (DonemYil, DonemAy)
    );
END;
GO

/* 17. EgitimIcerikleri */
IF OBJECT_ID(N'dbo.EgitimIcerikleri', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.EgitimIcerikleri (
        IcerikID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_EgitimIcerikleri PRIMARY KEY,
        Baslik NVARCHAR(400) NOT NULL,
        Kategori NVARCHAR(160) NOT NULL,
        IcerikTuru NVARCHAR(80) NOT NULL,
        SureDakika INT NOT NULL CONSTRAINT DF_EgitimIcerikleri_Sure DEFAULT 0,
        Aciklama NVARCHAR(1000) NULL,
        DosyaYolu NVARCHAR(600) NULL,
        YayinDurumu NVARCHAR(60) NOT NULL CONSTRAINT DF_EgitimIcerikleri_Durum DEFAULT N'Taslak',
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_EgitimIcerikleri_OlusturmaTarihi DEFAULT SYSUTCDATETIME(),
        GuncellemeTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_EgitimIcerikleri_GuncellemeTarihi DEFAULT SYSUTCDATETIME()
    );
END;
GO

/* 18. YapayZekaSoruUretimleri */
IF OBJECT_ID(N'dbo.YapayZekaSoruUretimleri', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.YapayZekaSoruUretimleri (
        UretimID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_YapayZekaSoruUretimleri PRIMARY KEY,
        IsteyenKullaniciID INT NOT NULL CONSTRAINT FK_YapayZekaSoruUretimleri_Kullanicilar FOREIGN KEY REFERENCES dbo.Kullanicilar(KullaniciID),
        Kategori NVARCHAR(160) NOT NULL,
        ZorlukSeviyesi NVARCHAR(40) NOT NULL,
        IstenenSoruAdedi INT NOT NULL,
        UretilenSoruAdedi INT NOT NULL,
        UretimDurumu NVARCHAR(60) NOT NULL CONSTRAINT DF_YapayZekaSoruUretimleri_Durum DEFAULT N'Onay bekliyor',
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_YapayZekaSoruUretimleri_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
END;
GO

/* 19. SoruHavuzu */
IF OBJECT_ID(N'dbo.SoruHavuzu', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.SoruHavuzu (
        SoruID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_SoruHavuzu PRIMARY KEY,
        UretimID INT NULL CONSTRAINT FK_SoruHavuzu_YapayZekaSoruUretimleri FOREIGN KEY REFERENCES dbo.YapayZekaSoruUretimleri(UretimID),
        Kategori NVARCHAR(160) NOT NULL,
        KonuBasligi NVARCHAR(240) NULL,
        SoruMetni NVARCHAR(MAX) NOT NULL,
        SecenekA NVARCHAR(500) NOT NULL,
        SecenekB NVARCHAR(500) NOT NULL,
        SecenekC NVARCHAR(500) NOT NULL,
        SecenekD NVARCHAR(500) NOT NULL,
        DogruCevap NCHAR(1) NOT NULL CONSTRAINT CK_SoruHavuzu_DogruCevap CHECK (DogruCevap IN (N'A', N'B', N'C', N'D')),
        ZorlukSeviyesi NVARCHAR(40) NOT NULL,
        Aciklama NVARCHAR(1000) NULL,
        KaynakTuru NVARCHAR(40) NOT NULL CONSTRAINT DF_SoruHavuzu_Kaynak DEFAULT N'Manuel',
        OnayDurumu NVARCHAR(60) NOT NULL CONSTRAINT DF_SoruHavuzu_OnayDurumu DEFAULT N'Onaylandı',
        OnaylayanKullaniciID INT NULL CONSTRAINT FK_SoruHavuzu_Kullanicilar FOREIGN KEY REFERENCES dbo.Kullanicilar(KullaniciID),
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_SoruHavuzu_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_SoruHavuzu_KategoriOnay ON dbo.SoruHavuzu(Kategori, OnayDurumu);
END;
GO

/* 20. DenemeSinavlari */
IF OBJECT_ID(N'dbo.DenemeSinavlari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.DenemeSinavlari (
        DenemeSinavID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_DenemeSinavlari PRIMARY KEY,
        SinavAdi NVARCHAR(240) NOT NULL,
        KonuKapsami NVARCHAR(200) NOT NULL,
        SoruSayisi INT NOT NULL,
        SureDakika INT NOT NULL,
        ZorlukSeviyesi NVARCHAR(40) NOT NULL,
        YayinDurumu NVARCHAR(40) NOT NULL CONSTRAINT DF_DenemeSinavlari_Durum DEFAULT N'Taslak',
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_DenemeSinavlari_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
END;
GO

/* 21. DenemeSinaviSorulari */
IF OBJECT_ID(N'dbo.DenemeSinaviSorulari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.DenemeSinaviSorulari (
        DenemeSinavSoruID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_DenemeSinaviSorulari PRIMARY KEY,
        DenemeSinavID INT NOT NULL CONSTRAINT FK_DenemeSinaviSorulari_DenemeSinavlari FOREIGN KEY REFERENCES dbo.DenemeSinavlari(DenemeSinavID),
        SoruID INT NOT NULL CONSTRAINT FK_DenemeSinaviSorulari_SoruHavuzu FOREIGN KEY REFERENCES dbo.SoruHavuzu(SoruID),
        SoruSirasi INT NOT NULL,
        CONSTRAINT UQ_DenemeSinaviSorulari_SinavSoru UNIQUE (DenemeSinavID, SoruID)
    );
END;
GO

/* 22. ResmiSinavlar */
IF OBJECT_ID(N'dbo.ResmiSinavlar', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ResmiSinavlar (
        SinavID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_ResmiSinavlar PRIMARY KEY,
        SinavTuru NVARCHAR(60) NOT NULL,
        EhliyetSinifi NVARCHAR(20) NULL,
        SinavTarihi DATE NOT NULL,
        SinavSaati TIME(0) NULL,
        SinavYeri NVARCHAR(300) NULL,
        Aciklama NVARCHAR(500) NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_ResmiSinavlar_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_ResmiSinavlar_Tarih ON dbo.ResmiSinavlar(SinavTarihi, SinavTuru);
END;
GO

/* 23. KursiyerSinavSonuclari */
IF OBJECT_ID(N'dbo.KursiyerSinavSonuclari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.KursiyerSinavSonuclari (
        SinavSonucID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_KursiyerSinavSonuclari PRIMARY KEY,
        KursiyerID INT NOT NULL CONSTRAINT FK_KursiyerSinavSonuclari_Kursiyerler FOREIGN KEY REFERENCES dbo.Kursiyerler(KursiyerID),
        SinavID INT NULL CONSTRAINT FK_KursiyerSinavSonuclari_ResmiSinavlar FOREIGN KEY REFERENCES dbo.ResmiSinavlar(SinavID),
        DenemeSinavID INT NULL CONSTRAINT FK_KursiyerSinavSonuclari_DenemeSinavlari FOREIGN KEY REFERENCES dbo.DenemeSinavlari(DenemeSinavID),
        SinavTarihi DATE NOT NULL,
        Puan DECIMAL(5,2) NULL,
        SonucDurumu NVARCHAR(40) NOT NULL CONSTRAINT DF_KursiyerSinavSonuclari_Durum DEFAULT N'Planlandı',
        Aciklama NVARCHAR(500) NULL
    );
    CREATE INDEX IX_KursiyerSinavSonuclari_Kursiyer ON dbo.KursiyerSinavSonuclari(KursiyerID, SinavTarihi DESC);
END;
GO

/* 24. Mesajlar */
IF OBJECT_ID(N'dbo.Mesajlar', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Mesajlar (
        MesajID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Mesajlar PRIMARY KEY,
        UstMesajID INT NULL CONSTRAINT FK_Mesajlar_UstMesaj FOREIGN KEY REFERENCES dbo.Mesajlar(MesajID),
        GonderenTuru NVARCHAR(40) NOT NULL,
        GonderenID INT NULL,
        GonderenAdi NVARCHAR(240) NOT NULL,
        AliciTuru NVARCHAR(40) NOT NULL,
        AliciID INT NULL,
        AliciAdi NVARCHAR(240) NOT NULL,
        Konu NVARCHAR(400) NOT NULL,
        MesajIcerigi NVARCHAR(MAX) NOT NULL,
        GonderimTuru NVARCHAR(80) NOT NULL CONSTRAINT DF_Mesajlar_GonderimTuru DEFAULT N'Kişiye özel',
        EkDosyaYolu NVARCHAR(600) NULL,
        OkunduMu BIT NOT NULL CONSTRAINT DF_Mesajlar_OkunduMu DEFAULT 0,
        GonderimTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Mesajlar_GonderimTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_Mesajlar_GonderimTarihi ON dbo.Mesajlar(GonderimTarihi DESC);
END;
GO

/* 25. Bildirimler */
IF OBJECT_ID(N'dbo.Bildirimler', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Bildirimler (
        BildirimID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Bildirimler PRIMARY KEY,
        BildirimTuru NVARCHAR(80) NOT NULL,
        Baslik NVARCHAR(240) NOT NULL,
        Icerik NVARCHAR(1000) NOT NULL,
        AliciTipi NVARCHAR(60) NOT NULL,
        HedefKisiID INT NULL,
        AliciOzeti NVARCHAR(120) NULL,
        OkunduMu BIT NOT NULL CONSTRAINT DF_Bildirimler_OkunduMu DEFAULT 0,
        Durum NVARCHAR(40) NOT NULL CONSTRAINT DF_Bildirimler_Durum DEFAULT N'Gönderildi',
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_Bildirimler_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_Bildirimler_TarihOkundu ON dbo.Bildirimler(OlusturmaTarihi DESC, OkunduMu);
END;
GO

/* 26. RaporKayitlari */
IF OBJECT_ID(N'dbo.RaporKayitlari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.RaporKayitlari (
        RaporID INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_RaporKayitlari PRIMARY KEY,
        OlusturanKullaniciID INT NULL CONSTRAINT FK_RaporKayitlari_Kullanicilar FOREIGN KEY REFERENCES dbo.Kullanicilar(KullaniciID),
        RaporTuru NVARCHAR(160) NOT NULL,
        BaslangicTarihi DATE NULL,
        BitisTarihi DATE NULL,
        DonemSecimi NVARCHAR(60) NULL,
        DosyaTuru NVARCHAR(30) NOT NULL,
        OlusturmaTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_RaporKayitlari_OlusturmaTarihi DEFAULT SYSUTCDATETIME()
    );
END;
GO

/* 28. DenetimKayitlari */
IF OBJECT_ID(N'dbo.DenetimKayitlari', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.DenetimKayitlari (
        DenetimID BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_DenetimKayitlari PRIMARY KEY,
        Modul NVARCHAR(60) NOT NULL,
        IslemTuru NVARCHAR(40) NOT NULL,
        TabloAdi NVARCHAR(120) NOT NULL,
        KayitID NVARCHAR(80) NULL,
        DetayJson NVARCHAR(MAX) NULL CONSTRAINT CK_DenetimKayitlari_DetayJson CHECK (DetayJson IS NULL OR ISJSON(DetayJson) = 1),
        YapanKullaniciID INT NULL CONSTRAINT FK_DenetimKayitlari_Kullanicilar FOREIGN KEY REFERENCES dbo.Kullanicilar(KullaniciID),
        IslemTarihi DATETIME2(0) NOT NULL CONSTRAINT DF_DenetimKayitlari_IslemTarihi DEFAULT SYSUTCDATETIME()
    );
    CREATE INDEX IX_DenetimKayitlari_Tarih ON dbo.DenetimKayitlari(IslemTarihi DESC);
END;
GO

/* Temel başlangıç verileri (idempotent) */
IF NOT EXISTS (SELECT 1 FROM dbo.Roller WHERE RolAdi = N'Yönetici')
    INSERT dbo.Roller (RolAdi, YetkilerMetni) VALUES (N'Yönetici', N'Tam yetki');
IF NOT EXISTS (SELECT 1 FROM dbo.Roller WHERE RolAdi = N'Eğitim sorumlusu')
    INSERT dbo.Roller (RolAdi, YetkilerMetni) VALUES (N'Eğitim sorumlusu', N'Kursiyer, eğitmen, takvim, eğitim ve sınav yönetimi');
IF NOT EXISTS (SELECT 1 FROM dbo.Roller WHERE RolAdi = N'Muhasebe')
    INSERT dbo.Roller (RolAdi, YetkilerMetni) VALUES (N'Muhasebe', N'Ödemeler, giderler, taksitler ve finans raporları');
GO

IF NOT EXISTS (SELECT 1 FROM dbo.SistemAyarlari)
BEGIN
    INSERT dbo.SistemAyarlari (KursAdi, Telefon, Adres, VarsayilanDersSuresiDakika, ParaBirimi, SaatDilimi)
    VALUES (N'Rota Sürücü Kursu', N'0212 555 01 01', N'Kadıköy, İstanbul', 50, N'Türk Lirası (₺)', N'Europe/Istanbul');
END;
GO
