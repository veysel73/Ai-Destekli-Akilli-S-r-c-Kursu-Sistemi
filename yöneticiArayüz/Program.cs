using System.Data;
using System.Globalization;
using System.Net;
using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.Data.SqlClient;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddCors(options => options.AddPolicy("LocalLiveServer", policy =>
    policy.SetIsOriginAllowed(origin =>
    {
        if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri) || uri.Scheme != Uri.UriSchemeHttp)
            return false;
        return uri.Host.Equals("localhost", StringComparison.OrdinalIgnoreCase)
            || (IPAddress.TryParse(uri.Host, out var address) && IPAddress.IsLoopback(address));
    })
    .AllowAnyHeader()
    .AllowAnyMethod()));
var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? throw new InvalidOperationException("ConnectionStrings:Default tanımlı değil.");

var app = builder.Build();
app.UseCors("LocalLiveServer");

var allowedModules = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
{
    "dashboard", "kursiyerler", "egitmenler", "takvim", "talepler", "araclar",
    "finans", "egitim", "raporlar", "mesajlar", "ayarlar"
};

app.UseExceptionHandler(handler => handler.Run(async context =>
{
    var error = context.Features.Get<IExceptionHandlerFeature>()?.Error;
    app.Logger.LogError(error, "API isteği işlenemedi.");
    context.Response.StatusCode = error is SqlException ? StatusCodes.Status503ServiceUnavailable : StatusCodes.Status500InternalServerError;
    context.Response.ContentType = "application/json; charset=utf-8";
    var sqlError = error as SqlException;
    var message = sqlError?.Number switch
    {
        2628 or 8152 => "Girilen değerlerden biri veritabanı alan sınırını aşıyor.",
        2601 or 2627 => "Bu kayıt, benzersiz olması gereken bir alanla zaten mevcut.",
        547 => "Seçilen ilişkili kayıt bulunamadı veya başka bir kayıt tarafından kullanılıyor.",
        208 => "SürücüDB2'de kullanılan tablo bulunamadı: " + sqlError!.Message,
        207 => "SürücüDB2 tablosunda kullanılan kolon bulunamadı: " + sqlError!.Message,
        -1 => "SQL Server bağlantısı kurulamadı: " + sqlError!.Message,
        null => "Sunucu isteği işlerken bir hata oluştu.",
        _ => "SürücüDB2 kaydı tamamlanamadı. SQL hata kodu: " + sqlError.Number.ToString(CultureInfo.InvariantCulture)
    };
    await context.Response.WriteAsJsonAsync(new { error = message, sqlError = sqlError?.Number });
}));

app.MapGet("/api/health", async () =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand("SELECT DB_NAME()", connection);
    var database = (string?)await command.ExecuteScalarAsync();
    return Results.Ok(new { status = "ok", database, serverTime = DateTimeOffset.UtcNow });
});

app.MapGet("/api/instructors", async () =>
{
    var instructors = new List<string>();
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand(@"
SELECT AdSoyad
FROM dbo.Egitmenler
WHERE NULLIF(LTRIM(RTRIM(AdSoyad)), N'') IS NOT NULL
  AND CalismaDurumu NOT IN (N'Pasif', N'Ayrıldı')
ORDER BY AdSoyad;", connection);
    await using var reader = await command.ExecuteReaderAsync();
    while (await reader.ReadAsync()) instructors.Add(reader.GetString(0));
    return Results.Ok(instructors);
});

app.MapGet("/api/schedule/options", async () =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    var students = new List<object>();
    await using (var command = new SqlCommand(@"
SELECT KursiyerID, Ad, Soyad
FROM dbo.Kursiyerler
ORDER BY Ad, Soyad, KursiyerID;", connection))
    await using (var reader = await command.ExecuteReaderAsync())
        while (await reader.ReadAsync())
            students.Add(new { id = reader.GetInt32(0), name = $"{reader.GetString(1)} {reader.GetString(2)}".Trim() });

    var instructors = new List<object>();
    await using (var command = new SqlCommand(@"
SELECT EgitmenID, AdSoyad
FROM dbo.Egitmenler
WHERE CalismaDurumu NOT IN (N'Pasif', N'Ayrıldı')
ORDER BY AdSoyad, EgitmenID;", connection))
    await using (var reader = await command.ExecuteReaderAsync())
        while (await reader.ReadAsync())
            instructors.Add(new { id = reader.GetInt32(0), name = reader.GetString(1) });

    var vehicles = new List<object>();
    await using (var command = new SqlCommand(@"
SELECT AracID, Plaka, Marka, Model
FROM dbo.Araclar
WHERE AracDurumu NOT IN (N'Bakımda', N'Kullanım dışı')
ORDER BY Plaka, AracID;", connection))
    await using (var reader = await command.ExecuteReaderAsync())
        while (await reader.ReadAsync())
            vehicles.Add(new { id = reader.GetInt32(0), plate = reader.GetString(1), label = $"{reader.GetString(1)} · {reader.GetString(2)} {reader.GetString(3)}" });

    return Results.Ok(new { students, instructors, vehicles });
});

app.MapGet("/api/users", async () =>
{
    var users = new List<object>();
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand(@"
SELECT k.KullaniciID, k.AdSoyad, k.Eposta, r.RolAdi, k.Durum, k.SonGirisTarihi
FROM dbo.Kullanicilar k
JOIN dbo.Roller r ON r.RolID = k.RolID
WHERE k.Durum = N'Aktif'
ORDER BY k.KullaniciID;", connection);
    await using var reader = await command.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        var values = new[]
        {
            Field("Ad soyad", reader.GetString(1)),
            Field("E-posta", reader.GetString(2)),
            Field("Rol", reader.GetString(3)),
            Field("Durum", reader.GetString(4)),
            Field("Son giriş", reader.IsDBNull(5) ? "—" : reader.GetDateTime(5).ToString("yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture))
        };
        users.Add(new RecordDto($"user:{reader.GetInt32(0)}", "ayarlar", "kullanıcı", reader.GetString(1),
            JsonSerializer.SerializeToElement(new { values }), reader.GetString(4), DateTime.MinValue, DateTime.MinValue));
    }
    return Results.Ok(users);
});

app.MapGet("/api/finance/expenses", async () => Results.Ok(await LoadFinanceExpenses(connectionString)));
app.MapGet("/api/reports/exam-results", async () =>
{
    var records = new List<RecordDto>();
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand(@"
SELECT s.SinavSonucID, CONCAT(k.Ad, N' ', k.Soyad), COALESCE(r.SinavTuru, d.SinavAdi, N'Sınav'),
       s.SinavTarihi, s.Puan, s.SonucDurumu, s.Aciklama
FROM dbo.KursiyerSinavSonuclari s
JOIN dbo.Kursiyerler k ON k.KursiyerID=s.KursiyerID
LEFT JOIN dbo.ResmiSinavlar r ON r.SinavID=s.SinavID
LEFT JOIN dbo.DenemeSinavlari d ON d.DenemeSinavID=s.DenemeSinavID
ORDER BY s.SinavTarihi DESC, s.SinavSonucID DESC;", connection);
    await using var reader = await command.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        var studentName = reader.GetString(1);
        var examDate = reader.GetDateTime(3);
        var outcome = reader.GetString(5);
        var values = new[]
        {
            Field("Kursiyer", studentName),
            Field("Sınav", reader.GetString(2)),
            Field("Tarih", examDate.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
            Field("Puan", reader.IsDBNull(4) ? "" : reader.GetDecimal(4).ToString(CultureInfo.InvariantCulture)),
            Field("Sonuç", outcome),
            Field("Açıklama", NullableText(reader, 6))
        };
        records.Add(new RecordDto($"exam-result:{reader.GetInt32(0)}", "raporlar", "sınav-sonucu", studentName,
            JsonSerializer.SerializeToElement(new { values }), outcome, examDate, examDate));
    }
    return Results.Ok(records);
});
app.MapGet("/api/education/questions", async () => Results.Ok(await LoadEducationQuestions(connectionString)));
app.MapGet("/api/education/exams", async () => Results.Ok(await LoadEducationExams(connectionString)));
app.MapGet("/api/education/exams/{id:int}", async (int id) =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    string title, category, difficulty, status;
    int questionCount, duration;
    await using (var command = new SqlCommand(@"
SELECT SinavAdi, KonuKapsami, SoruSayisi, SureDakika, ZorlukSeviyesi, YayinDurumu
FROM dbo.DenemeSinavlari WHERE DenemeSinavID=@Id;", connection))
    {
        command.Parameters.Add("@Id", SqlDbType.Int).Value = id;
        await using var reader = await command.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return Results.NotFound(new { error = "Deneme sınavı bulunamadı." });
        title = reader.GetString(0);
        category = reader.GetString(1);
        questionCount = reader.GetInt32(2);
        duration = reader.GetInt32(3);
        difficulty = reader.GetString(4);
        status = reader.GetString(5);
    }
    var questionIds = new List<int>();
    await using (var questions = new SqlCommand("SELECT SoruID FROM dbo.DenemeSinaviSorulari WHERE DenemeSinavID=@Id ORDER BY SoruSirasi;", connection))
    {
        questions.Parameters.Add("@Id", SqlDbType.Int).Value = id;
        await using var reader = await questions.ExecuteReaderAsync();
        while (await reader.ReadAsync()) questionIds.Add(reader.GetInt32(0));
    }
    var values = new[]
    {
        Field("Başlık", title),
        Field("Kategori", category),
        Field("Soru sayısı", questionCount.ToString(CultureInfo.InvariantCulture)),
        Field("Süre (dakika)", duration.ToString(CultureInfo.InvariantCulture)),
        Field("Zorluk", difficulty)
    };
    return Results.Ok(new
    {
        id = $"exam:{id}",
        module = "egitim",
        recordType = "deneme-sınavı",
        title,
        status,
        payload = new { values },
        questionIds
    });
});
app.MapPut("/api/education/exams/{id:int}/publish", async (int id) =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var transaction = (SqlTransaction)await connection.BeginTransactionAsync();
    try
    {
        await using var command = new SqlCommand(@"
UPDATE dbo.DenemeSinavlari SET YayinDurumu=N'Yayında'
WHERE DenemeSinavID=@Id AND YayinDurumu<>N'Arşivlendi';
SELECT @@ROWCOUNT;", connection, transaction);
        command.Parameters.Add("@Id", SqlDbType.Int).Value = id;
        if (Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
            return Results.NotFound(new { error = "Yayınlanacak deneme sınavı bulunamadı." });
        await WriteAuditLogAsync(connection, transaction, "egitim", "publish-exam", "dbo.DenemeSinavlari", id.ToString(CultureInfo.InvariantCulture));
        await transaction.CommitAsync();
        return Results.Ok(new { id = $"exam:{id}", status = "Yayında" });
    }
    catch
    {
        await transaction.RollbackAsync();
        throw;
    }
});
app.MapGet("/api/messages/notifications", async () => Results.Ok(await LoadNotifications(connectionString)));

app.MapGet("/api/records/{module}", async (string module, int? limit) =>
{
    if (!allowedModules.Contains(module)) return Results.BadRequest(new { error = "Geçersiz modül." });
    var clampedLimit = Math.Clamp(limit ?? 500, 1, 1000);

    if (module.Equals("kursiyerler", StringComparison.OrdinalIgnoreCase))
    {
        var students = new List<RecordDto>();
        await using var studentConnection = new SqlConnection(connectionString);
        await studentConnection.OpenAsync();
        await using var studentCommand = new SqlCommand(@"
SELECT TOP (@Limit) k.KursiyerID, k.Ad, k.Soyad, k.TCKimlikNo, k.DogumTarihi,
       k.Telefon, k.Eposta, k.Adres, k.EhliyetSinifi, k.KayitTarihi, k.KursUcreti,
       k.EgitimDurumu, k.Aciklama, e.AdSoyad AS EgitmenAdi, k.OlusturmaTarihi
FROM dbo.Kursiyerler AS k
LEFT JOIN dbo.Egitmenler AS e ON e.EgitmenID = k.AtananEgitmenID
ORDER BY k.OlusturmaTarihi DESC, k.KursiyerID DESC;", studentConnection);
        studentCommand.CommandTimeout = 10;
        studentCommand.Parameters.Add("@Limit", SqlDbType.Int).Value = clampedLimit;
        await using var studentReader = await studentCommand.ExecuteReaderAsync();
        while (await studentReader.ReadAsync())
        {
            var firstName = studentReader.GetString(1);
            var lastName = studentReader.GetString(2);
            var title = $"{firstName} {lastName}".Trim();
            var values = new[]
            {
                Field("Ad", firstName),
                Field("Soyad", lastName),
                Field("T.C. kimlik numarası", NullableText(studentReader, 3)),
                Field("Doğum tarihi", NullableDate(studentReader, 4)),
                Field("Telefon", NullableText(studentReader, 5)),
                Field("E-posta", NullableText(studentReader, 6)),
                Field("Adres", NullableText(studentReader, 7)),
                Field("Ehliyet sınıfı", studentReader.GetString(8)),
                Field("Kayıt tarihi", studentReader.GetDateTime(9).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
                Field("Kurs ücreti", studentReader.GetDecimal(10).ToString(CultureInfo.InvariantCulture)),
                Field("Atanan eğitmen", NullableText(studentReader, 13)),
                Field("Açıklama", NullableText(studentReader, 12)),
                Field("Eğitim durumu", studentReader.GetString(11))
            };
            var payload = JsonSerializer.SerializeToElement(new { values });
            students.Add(new RecordDto($"student:{studentReader.GetInt32(0)}", "kursiyerler", "kursiyer", title,
                payload, studentReader.GetString(11), studentReader.GetDateTime(14), studentReader.GetDateTime(14)));
        }
        return Results.Ok(students);
    }

    if (module.Equals("egitmenler", StringComparison.OrdinalIgnoreCase))
    {
        var instructors = new List<RecordDto>();
        await using var instructorConnection = new SqlConnection(connectionString);
        await instructorConnection.OpenAsync();
        await using var instructorCommand = new SqlCommand(@"
SELECT TOP (@Limit) EgitmenID, AdSoyad, Telefon, Eposta, Adres, MeslekiBilgiler,
       EhliyetYetkinlikleri, IseBaslamaTarihi, CalismaSaatleri,
       CASE WHEN CalismaDurumu IN (N'Bakımda', N'Kullanım dışı') THEN N'Görevde' ELSE CalismaDurumu END,
       OlusturmaTarihi
FROM dbo.Egitmenler
WHERE CalismaDurumu <> N'Pasif'
ORDER BY OlusturmaTarihi DESC, EgitmenID DESC;", instructorConnection);
        instructorCommand.CommandTimeout = 10;
        instructorCommand.Parameters.Add("@Limit", SqlDbType.Int).Value = clampedLimit;
        await using var instructorReader = await instructorCommand.ExecuteReaderAsync();
        while (await instructorReader.ReadAsync())
        {
            var fullName = instructorReader.GetString(1);
            var values = new[]
            {
                Field("Ad soyad", fullName),
                Field("Telefon", NullableText(instructorReader, 2)),
                Field("E-posta", NullableText(instructorReader, 3)),
                Field("Adres", NullableText(instructorReader, 4)),
                Field("Mesleki bilgiler", NullableText(instructorReader, 5)),
                Field("Ehliyet sınıfı / yetkinlik", instructorReader.GetString(6)),
                Field("İşe başlama tarihi", NullableDate(instructorReader, 7)),
                Field("Çalışma durumu", instructorReader.GetString(9)),
                Field("Çalışma günleri", ParseInstructorSchedule(instructorReader.GetString(8)).Days),
                Field("Başlangıç saati", ParseInstructorSchedule(instructorReader.GetString(8)).Start),
                Field("Bitiş saati", ParseInstructorSchedule(instructorReader.GetString(8)).End)
            };
            instructors.Add(new RecordDto($"instructor:{instructorReader.GetInt32(0)}", "egitmenler", "egitmen",
                fullName, JsonSerializer.SerializeToElement(new { values }), instructorReader.GetString(9),
                instructorReader.GetDateTime(10), instructorReader.GetDateTime(10)));
        }
        return Results.Ok(instructors);
    }

    var domainRecords = await LoadDomainRecords(module, connectionString, clampedLimit);
    if (domainRecords is not null) return Results.Ok(domainRecords);
    return Results.Ok(Array.Empty<RecordDto>());
});

app.MapPost("/api/records", async (RecordInput input) =>
{
    var module = input.Module?.Trim() ?? "";
    if (!allowedModules.Contains(module)) return Results.BadRequest(new { error = "Geçersiz modül." });

    if (module.Equals("kursiyerler", StringComparison.OrdinalIgnoreCase))
    {
        var values = ReadFormValues(input.Payload);
        var requiredStudentFields = new[]
        {
            "Ad", "Soyad", "T.C. kimlik numarası", "Doğum tarihi", "Telefon", "E-posta",
            "Adres", "Ehliyet sınıfı", "Kayıt tarihi", "Kurs ücreti", "Atanan eğitmen"
        };
        var missingStudentFields = requiredStudentFields
            .Where(field => string.IsNullOrWhiteSpace(GetField(values, field)))
            .ToArray();
        if (missingStudentFields.Length > 0)
            return Results.BadRequest(new { error = $"Şu alanlar zorunludur: {string.Join(", ", missingStudentFields)}." });

        var firstName = GetField(values, "Ad");
        var lastName = GetField(values, "Soyad");
        var nationalId = NullIfBlank(GetField(values, "T.C. kimlik numarası"));
        var birthDate = ParseDate(GetField(values, "Doğum tarihi"));
        var registrationDate = ParseDate(GetField(values, "Kayıt tarihi"));
        var courseFee = ParseMoney(GetField(values, "Kurs ücreti"));
        if (birthDate is null) return Results.BadRequest(new { error = "Geçerli bir doğum tarihi girin." });
        if (registrationDate is null) return Results.BadRequest(new { error = "Geçerli bir kayıt tarihi girin." });
        if (courseFee is null || courseFee.Value <= 0) return Results.BadRequest(new { error = "Kurs ücreti sıfırdan büyük olmalıdır." });
        var licenseClass = GetField(values, "Ehliyet sınıfı");
        var instructorName = NullIfBlank(GetField(values, "Atanan eğitmen"));
        var requestedId = ParseEntityId(input.Id, "student:");
        await using var studentConnection = new SqlConnection(connectionString);
        await studentConnection.OpenAsync();
        await using var studentTransaction = (SqlTransaction)await studentConnection.BeginTransactionAsync();
        try
        {
            int? instructorId = null;
            if (instructorName is not null)
            {
                await using var findInstructor = new SqlCommand(
                    "SELECT EgitmenID FROM dbo.Egitmenler WHERE AdSoyad=@Name AND CalismaDurumu NOT IN (N'Pasif',N'Ayrıldı')",
                    studentConnection, studentTransaction);
                findInstructor.Parameters.Add("@Name", SqlDbType.NVarChar, 240).Value = instructorName;
                var instructorResult = await findInstructor.ExecuteScalarAsync();
                if (instructorResult is null) return Results.BadRequest(new { error = "Seçilen eğitmen etkin eğitmenler arasında bulunamadı." });
                instructorId = Convert.ToInt32(instructorResult, CultureInfo.InvariantCulture);
            }

            int studentId;
            string action;
            if (requestedId is int existingStudentId)
            {
                await using var update = new SqlCommand(@"
UPDATE dbo.Kursiyerler
SET Ad=@Ad, Soyad=@Soyad, TCKimlikNo=@TCKimlikNo, DogumTarihi=@DogumTarihi,
    Telefon=@Telefon, Eposta=@Eposta, Adres=@Adres, EhliyetSinifi=@EhliyetSinifi,
    KayitTarihi=@KayitTarihi, KursUcreti=@KursUcreti, AtananEgitmenID=@EgitmenID,
    EgitimDurumu=@EgitimDurumu, Aciklama=@Aciklama, GuncellemeTarihi=SYSUTCDATETIME()
WHERE KursiyerID=@KursiyerID;
SELECT @@ROWCOUNT;", studentConnection, studentTransaction);
                AddStudentParameters(update, values, firstName, lastName, nationalId, birthDate, registrationDate.Value, courseFee.Value, licenseClass, instructorId);
                update.Parameters.Add("@KursiyerID", SqlDbType.Int).Value = existingStudentId;
                if (Convert.ToInt32(await update.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
                    return Results.NotFound(new { error = "Güncellenecek kursiyer bulunamadı." });
                studentId = existingStudentId;
                action = "update";
            }
            else
            {
                await using var insert = new SqlCommand(@"
INSERT dbo.Kursiyerler(Ad, Soyad, TCKimlikNo, DogumTarihi, Telefon, Eposta, Adres, EhliyetSinifi,
                       KayitTarihi, KayitNumarasi, KursUcreti, AtananEgitmenID, EgitimDurumu, Aciklama, AvatarRengi)
OUTPUT INSERTED.KursiyerID
VALUES(@Ad, @Soyad, @TCKimlikNo, @DogumTarihi, @Telefon, @Eposta, @Adres, @EhliyetSinifi,
       @KayitTarihi, @KayitNumarasi, @KursUcreti, @EgitmenID, @EgitimDurumu, @Aciklama, N'avatar-sky');",
                    studentConnection, studentTransaction);
                AddStudentParameters(insert, values, firstName, lastName, nationalId, birthDate, registrationDate.Value, courseFee.Value, licenseClass, instructorId);
                insert.Parameters.Add("@KayitNumarasi", SqlDbType.NVarChar, 30).Value = ($"KRS-{registrationDate.Value:yyyy}-{Guid.NewGuid():N}")[..30];
                studentId = Convert.ToInt32(await insert.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
                action = "create";
            }

            await WriteAuditLogAsync(studentConnection, studentTransaction, "kursiyerler", action, "dbo.Kursiyerler", studentId.ToString(CultureInfo.InvariantCulture));
            await studentTransaction.CommitAsync();
            var name = $"{firstName} {lastName}".Trim();
            return Results.Ok(new
            {
                id = $"student:{studentId}",
                module,
                recordType = "kursiyer",
                title = name,
                status = GetField(values, "Eğitim durumu") is { Length: > 0 } state ? state : "Yeni kayıt",
                savedTo = "dbo.Kursiyerler"
            });
        }
        catch
        {
            await studentTransaction.RollbackAsync();
            throw;
        }
    }

    if (module.Equals("egitmenler", StringComparison.OrdinalIgnoreCase))
    {
        var values = ReadFormValues(input.Payload);
        var requiredInstructorFields = new[]
        {
            "Ad soyad", "Telefon", "E-posta", "Adres", "Mesleki bilgiler",
            "Ehliyet sınıfı / yetkinlik", "İşe başlama tarihi", "Çalışma durumu",
            "Çalışma günleri", "Başlangıç saati", "Bitiş saati"
        };
        var missingInstructorFields = requiredInstructorFields
            .Where(field => string.IsNullOrWhiteSpace(GetField(values, field)))
            .ToArray();
        if (missingInstructorFields.Length > 0)
            return Results.BadRequest(new { error = $"Şu alanlar zorunludur: {string.Join(", ", missingInstructorFields)}." });

        var fullName = GetField(values, "Ad soyad").Trim();
        if (ParseDate(GetField(values, "İşe başlama tarihi")) is null)
            return Results.BadRequest(new { error = "Geçerli bir işe başlama tarihi girin." });
        var schedule = BuildInstructorSchedule(values);
        if (schedule is null) return Results.BadRequest(new { error = "Çalışma günlerini ve geçerli bir başlangıç/bitiş saati seçin." });
        var requestedId = ParseEntityId(input.Id, "instructor:");
        await using var instructorConnection = new SqlConnection(connectionString);
        await instructorConnection.OpenAsync();
        await using var instructorTransaction = (SqlTransaction)await instructorConnection.BeginTransactionAsync();
        try
        {
            int instructorId;
            var action = requestedId.HasValue ? "update" : "create";
            if (requestedId is int existingId)
            {
                await using var update = new SqlCommand(@"
UPDATE dbo.Egitmenler
SET AdSoyad=@AdSoyad, Telefon=@Telefon, Eposta=@Eposta, Adres=@Adres,
    MeslekiBilgiler=@MeslekiBilgiler, EhliyetYetkinlikleri=@Yetkinlik,
    IseBaslamaTarihi=@IseBaslamaTarihi, CalismaDurumu=@Durum, CalismaSaatleri=@CalismaSaatleri,
    GuncellemeTarihi=SYSUTCDATETIME()
WHERE EgitmenID=@Id;
SELECT @@ROWCOUNT;", instructorConnection, instructorTransaction);
                AddInstructorParameters(update, values, fullName, schedule);
                update.Parameters.Add("@Id", SqlDbType.Int).Value = existingId;
                if (Convert.ToInt32(await update.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
                    return Results.NotFound(new { error = "Güncellenecek eğitmen bulunamadı." });
                instructorId = existingId;
            }
            else
            {
                await using var insert = new SqlCommand(@"
INSERT dbo.Egitmenler(AdSoyad, Telefon, Eposta, Adres, MeslekiBilgiler, EhliyetYetkinlikleri, IseBaslamaTarihi, CalismaDurumu, CalismaSaatleri, AvatarRengi)
OUTPUT INSERTED.EgitmenID
VALUES(@AdSoyad, @Telefon, @Eposta, @Adres, @MeslekiBilgiler, @Yetkinlik, @IseBaslamaTarihi, @Durum, @CalismaSaatleri, N'avatar-sky');",
                    instructorConnection, instructorTransaction);
                AddInstructorParameters(insert, values, fullName, schedule);
                instructorId = Convert.ToInt32(await insert.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
            }

            await WriteAuditLogAsync(instructorConnection, instructorTransaction, "egitmenler", action, "dbo.Egitmenler", instructorId.ToString(CultureInfo.InvariantCulture));
            await instructorTransaction.CommitAsync();
            return Results.Ok(new
            {
                id = $"instructor:{instructorId}",
                module,
                recordType = "egitmen",
                title = fullName,
                status = GetField(values, "Çalışma durumu") is { Length: > 0 } state ? state : "Görevde",
                savedTo = "dbo.Egitmenler"
            });
        }
        catch
        {
            await instructorTransaction.RollbackAsync();
            throw;
        }
    }

    // Specific sub-forms must be matched before the generic module fallback.
    if (module.Equals("finans", StringComparison.OrdinalIgnoreCase) && (input.Id?.StartsWith("expense:", StringComparison.OrdinalIgnoreCase) == true || input.FormTitle?.Contains("gider", StringComparison.OrdinalIgnoreCase) == true))
        return await SaveExpenseRecordAsync(input, connectionString);
    if (module.Equals("egitim", StringComparison.OrdinalIgnoreCase) && (input.Id?.StartsWith("question:", StringComparison.OrdinalIgnoreCase) == true || input.FormTitle?.Contains("soru ekle", StringComparison.OrdinalIgnoreCase) == true))
        return await SaveQuestionRecordAsync(input, connectionString);
    if (module.Equals("egitim", StringComparison.OrdinalIgnoreCase) && (input.Id?.StartsWith("exam:", StringComparison.OrdinalIgnoreCase) == true || input.FormTitle?.Contains("deneme sınavı", StringComparison.OrdinalIgnoreCase) == true))
        return await SaveExamRecordAsync(input, connectionString);
    if (module.Equals("mesajlar", StringComparison.OrdinalIgnoreCase) && (input.Id?.StartsWith("notification:", StringComparison.OrdinalIgnoreCase) == true || input.FormTitle?.Contains("bildirim", StringComparison.OrdinalIgnoreCase) == true))
        return await SaveNotificationRecordAsync(input, connectionString);
    if (module.Equals("ayarlar", StringComparison.OrdinalIgnoreCase) && (input.Id?.StartsWith("user:", StringComparison.OrdinalIgnoreCase) == true || input.FormTitle?.Contains("kullanıcı", StringComparison.OrdinalIgnoreCase) == true))
        return await SaveUserRecordAsync(input, connectionString);

    if (module is "araclar" or "takvim" or "finans" or "egitim" or "mesajlar")
        return await SaveDomainRecordAsync(input, connectionString);
    if (module.Equals("talepler", StringComparison.OrdinalIgnoreCase))
        return await SaveRequestStatusAsync(input, connectionString);

    return Results.BadRequest(new { error = $"'{module}' bölümü için tanımlı bir kayıt tablosu bulunmuyor; genel tabloya kaydetme kapalı." });
});

app.MapDelete("/api/students/{id:int}", async (int id) =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    try
    {
        await using var command = new SqlCommand("DELETE dbo.Kursiyerler WHERE KursiyerID=@Id; SELECT @@ROWCOUNT;", connection);
        command.Parameters.Add("@Id", SqlDbType.Int).Value = id;
        var affected = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
        if (affected == 0) return Results.NotFound();
        await WriteAuditLogAsync(connection, null, "kursiyerler", "delete", "dbo.Kursiyerler", id.ToString(CultureInfo.InvariantCulture));
        return Results.NoContent();
    }
    catch (SqlException ex) when (ex.Number == 547)
    {
        return Results.Conflict(new { error = "Bu kursiyere bağlı ders, ödeme veya talep kaydı bulunduğu için silinemedi." });
    }
});

app.MapDelete("/api/instructors/{id:int}", async (int id) =>
    await DeleteOrSoftDeactivateAsync(
        connectionString,
        id,
        "egitmenler",
        "dbo.Egitmenler",
        "DELETE dbo.Egitmenler WHERE EgitmenID=@Id; SELECT @@ROWCOUNT;",
        "UPDATE dbo.Egitmenler SET CalismaDurumu=N'Pasif', GuncellemeTarihi=SYSUTCDATETIME() WHERE EgitmenID=@Id; SELECT @@ROWCOUNT;"));

app.MapDelete("/api/users/{id:int}", async (int id) =>
    await DeleteOrSoftDeactivateAsync(
        connectionString,
        id,
        "ayarlar",
        "dbo.Kullanicilar",
        "DELETE dbo.Kullanicilar WHERE KullaniciID=@Id; SELECT @@ROWCOUNT;",
        "UPDATE dbo.Kullanicilar SET Durum=N'Pasif', GuncellemeTarihi=SYSUTCDATETIME() WHERE KullaniciID=@Id; SELECT @@ROWCOUNT;"));

app.MapDelete("/api/finance/expenses/{id:int}", async (int id) =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand("DELETE dbo.Giderler WHERE GiderID=@Id; SELECT @@ROWCOUNT;", connection);
    command.Parameters.Add("@Id", SqlDbType.Int).Value = id;
    var affected = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
    if (affected == 0) return Results.NotFound();
    await WriteAuditLogAsync(connection, null, "finans", "delete-expense", "dbo.Giderler", id.ToString(CultureInfo.InvariantCulture));
    return Results.NoContent();
});

app.MapDelete("/api/education/questions/{id:int}", async (int id) =>
    await DeleteOrSoftDeactivateAsync(
        connectionString,
        id,
        "egitim",
        "dbo.SoruHavuzu",
        "DELETE dbo.SoruHavuzu WHERE SoruID=@Id; SELECT @@ROWCOUNT;",
        "UPDATE dbo.SoruHavuzu SET OnayDurumu=N'Arşivlendi' WHERE SoruID=@Id; SELECT @@ROWCOUNT;"));

app.MapDelete("/api/education/exams/{id:int}", async (int id) =>
    await DeleteOrSoftDeactivateAsync(
        connectionString,
        id,
        "egitim",
        "dbo.DenemeSinavlari",
        "DELETE dbo.DenemeSinavlari WHERE DenemeSinavID=@Id; SELECT @@ROWCOUNT;",
        "UPDATE dbo.DenemeSinavlari SET YayinDurumu=N'Arşivlendi' WHERE DenemeSinavID=@Id; SELECT @@ROWCOUNT;"));

app.MapDelete("/api/messages/notifications/{id:int}", async (int id) =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand("DELETE dbo.Bildirimler WHERE BildirimID=@Id; SELECT @@ROWCOUNT;", connection);
    command.Parameters.Add("@Id", SqlDbType.Int).Value = id;
    var affected = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
    if (affected == 0) return Results.NotFound();
    await WriteAuditLogAsync(connection, null, "mesajlar", "delete-notification", "dbo.Bildirimler", id.ToString(CultureInfo.InvariantCulture));
    return Results.NoContent();
});

app.MapDelete("/api/domain/{module}/{id:int}", async (string module, int id) =>
{
    var lower = module.ToLowerInvariant();
    if (lower == "araclar")
    {
        return await DeleteOrSoftDeactivateAsync(
            connectionString,
            id,
            "araclar",
            "dbo.Araclar",
            "DELETE dbo.Araclar WHERE AracID=@Id; SELECT @@ROWCOUNT;",
            "UPDATE dbo.Araclar SET AracDurumu=N'Kullanım dışı', GuncellemeTarihi=SYSUTCDATETIME() WHERE AracID=@Id; SELECT @@ROWCOUNT;");
    }

    var (tableName, sql) = lower switch
    {
        "takvim" => ("dbo.DireksiyonDersleri", "DELETE dbo.DireksiyonDersleri WHERE DersID=@Id; SELECT @@ROWCOUNT;"),
        "finans" => ("dbo.Odemeler", "DELETE dbo.Odemeler WHERE OdemeID=@Id; SELECT @@ROWCOUNT;"),
        "egitim" => ("dbo.EgitimIcerikleri", "DELETE dbo.EgitimIcerikleri WHERE IcerikID=@Id; SELECT @@ROWCOUNT;"),
        "mesajlar" => ("dbo.Mesajlar", "UPDATE dbo.Mesajlar SET UstMesajID=NULL WHERE UstMesajID=@Id; DELETE dbo.Mesajlar WHERE MesajID=@Id; SELECT @@ROWCOUNT;"),
        _ => (null, null)
    };
    if (sql is null || tableName is null) return Results.BadRequest(new { error = "Bu modül için silme işlemi desteklenmiyor." });
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    try
    {
        await using var command = new SqlCommand(sql, connection);
        command.Parameters.Add("@Id", SqlDbType.Int).Value = id;
        var affected = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
        if (affected == 0) return Results.NotFound();
        await WriteAuditLogAsync(connection, null, lower, "delete", tableName, id.ToString(CultureInfo.InvariantCulture));
        return Results.NoContent();
    }
    catch (SqlException ex) when (ex.Number == 547)
    {
        return Results.Conflict(new { error = "Bu kayıt başka bir tabloyla ilişkili olduğu için silinemedi." });
    }
});

app.MapGet("/api/students/summary", async () =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand(@"
SELECT COUNT(*) AS Total,
       SUM(CASE WHEN EgitimDurumu IN (N'Aktif',N'Eğitimde',N'Teorik eğitim',N'Direksiyon eğitiminde') THEN 1 ELSE 0 END) AS InTraining,
       SUM(CASE WHEN KayitTarihi >= DATEFROMPARTS(YEAR(GETDATE()),MONTH(GETDATE()),1) THEN 1 ELSE 0 END) AS ThisMonth
FROM dbo.Kursiyerler;", connection);
    await using var reader = await command.ExecuteReaderAsync();
    await reader.ReadAsync();
    return Results.Ok(new
    {
        total = reader.GetInt32(0),
        inTraining = reader.IsDBNull(1) ? 0 : reader.GetInt32(1),
        thisMonth = reader.IsDBNull(2) ? 0 : reader.GetInt32(2)
    });
});

app.MapGet("/api/settings/{key}", async (string key) =>
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    if (key.Equals("admin-profile", StringComparison.OrdinalIgnoreCase))
    {
        await using var profile = new SqlCommand(@"
SELECT TOP(1) k.AdSoyad, k.Eposta, k.Telefon, k.Gorev
FROM dbo.Kullanicilar k
JOIN dbo.Roller r ON r.RolID = k.RolID
WHERE r.RolAdi = N'Yönetici' AND k.Durum = N'Aktif'
ORDER BY k.KullaniciID;", connection);
        await using var reader = await profile.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return Results.NotFound();
        var values = new[]
        {
            Field("Ad soyad", reader.GetString(0)),
            Field("E-posta adresi", reader.GetString(1)),
            Field("Telefon numarası", NullableText(reader, 2)),
            Field("Görev", NullableText(reader, 3))
        };
        return Results.Json(new { values });
    }
    if (key.Equals("system", StringComparison.OrdinalIgnoreCase) || key.Equals("notifications", StringComparison.OrdinalIgnoreCase))
    {
        await using var settings = new SqlCommand(@"
SELECT TOP(1) KursAdi, Telefon, Adres, VarsayilanDersSuresiDakika, ParaBirimi, SaatDilimi,
       BildirimYeniKursiyer, BildirimGecikmisTaksit, BildirimYeniTalep, BildirimAracBakimi, BildirimSinavSonucu
FROM dbo.SistemAyarlari
ORDER BY AyarID;", connection);
        await using var reader = await settings.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return Results.NotFound();
        object[] values = key.Equals("system", StringComparison.OrdinalIgnoreCase)
            ? [
                Field("Kurs adı", reader.GetString(0)),
                Field("Telefon", NullableText(reader, 1)),
                Field("Adres", NullableText(reader, 2)),
                Field("Varsayılan ders süresi", reader.GetInt32(3).ToString(CultureInfo.InvariantCulture)),
                Field("Para birimi", reader.GetString(4)),
                Field("Saat dilimi", reader.GetString(5))
            ]
            : [
                Field("Yeni kursiyer kaydı", reader.GetBoolean(6).ToString()),
                Field("Gecikmiş taksitler", reader.GetBoolean(7).ToString()),
                Field("Yeni randevu talebi", reader.GetBoolean(8).ToString()),
                Field("Araç bakım tarihi yaklaştığında", reader.GetBoolean(9).ToString()),
                Field("Sınav sonuçları yayınlandığında", reader.GetBoolean(10).ToString())
            ];
        return Results.Json(new { values });
    }
    return Results.NotFound();
});

app.MapPut("/api/settings/{key}", async (string key, JsonElement value) =>
{
    var values = ReadFormValues(value);
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    if (key.Equals("admin-profile", StringComparison.OrdinalIgnoreCase))
    {
        var fullName = NullIfBlank(GetField(values, "Ad soyad")) ?? "Yönetici";
        var email = NullIfBlank(GetField(values, "E-posta adresi")) ?? "admin@rotakurs.com";
        var phone = NullIfBlank(GetField(values, "Telefon numarası"));
        var jobTitle = NullIfBlank(GetField(values, "Görev"));

        await using var profile = new SqlCommand(@"
UPDATE TOP(1) k
SET k.AdSoyad=@Name, k.Eposta=@Email, k.Telefon=@Phone, k.Gorev=@JobTitle, k.GuncellemeTarihi=SYSUTCDATETIME()
FROM dbo.Kullanicilar k
JOIN dbo.Roller r ON r.RolID = k.RolID
WHERE r.RolAdi = N'Yönetici' AND k.Durum = N'Aktif';
SELECT @@ROWCOUNT;", connection);
        profile.Parameters.Add("@Name", SqlDbType.NVarChar, 240).Value = Limit(fullName, 240);
        profile.Parameters.Add("@Email", SqlDbType.NVarChar, 300).Value = Limit(email, 300);
        profile.Parameters.Add("@Phone", SqlDbType.NVarChar, 60).Value = (object?)phone ?? DBNull.Value;
        profile.Parameters.Add("@JobTitle", SqlDbType.NVarChar, 160).Value = (object?)jobTitle ?? DBNull.Value;
        if (Convert.ToInt32(await profile.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
        {
            var roleId = await EnsureRoleIdAsync(connection, null, "Yönetici", "Tam yetki");
            await using var insertProfile = new SqlCommand(@"
INSERT dbo.Kullanicilar(RolID, AdSoyad, Eposta, Telefon, Gorev, SifreHash, Durum)
VALUES(@RolID, @Name, @Email, @Phone, @JobTitle, @Hash, N'Aktif');", connection);
            insertProfile.Parameters.Add("@RolID", SqlDbType.Int).Value = roleId;
            insertProfile.Parameters.Add("@Name", SqlDbType.NVarChar, 240).Value = Limit(fullName, 240);
            insertProfile.Parameters.Add("@Email", SqlDbType.NVarChar, 300).Value = Limit(email, 300);
            insertProfile.Parameters.Add("@Phone", SqlDbType.NVarChar, 60).Value = (object?)phone ?? DBNull.Value;
            insertProfile.Parameters.Add("@JobTitle", SqlDbType.NVarChar, 160).Value = (object?)jobTitle ?? DBNull.Value;
            insertProfile.Parameters.Add("@Hash", SqlDbType.NVarChar, 500).Value = HashPassword(Convert.ToBase64String(RandomNumberGenerator.GetBytes(18)));
            await insertProfile.ExecuteNonQueryAsync();
        }
        return Results.NoContent();
    }
    if (key.Equals("system", StringComparison.OrdinalIgnoreCase))
    {
        await using var settings = new SqlCommand(@"
UPDATE TOP(1) dbo.SistemAyarlari
SET KursAdi=@Name, Telefon=@Phone, Adres=@Address, VarsayilanDersSuresiDakika=@Minutes,
    ParaBirimi=@Currency, SaatDilimi=@Timezone, GuncellemeTarihi=SYSUTCDATETIME();
SELECT @@ROWCOUNT;", connection);
        settings.Parameters.Add("@Name", SqlDbType.NVarChar, 300).Value = GetField(values, "Kurs adı");
        settings.Parameters.Add("@Phone", SqlDbType.NVarChar, 60).Value = (object?)NullIfBlank(GetField(values, "Telefon")) ?? DBNull.Value;
        settings.Parameters.Add("@Address", SqlDbType.NVarChar, 600).Value = (object?)NullIfBlank(GetField(values, "Adres")) ?? DBNull.Value;
        var minutes = int.TryParse(GetField(values, "Varsayılan ders süresi").Split(' ')[0], out var parsedMinutes) ? parsedMinutes : 50;
        settings.Parameters.Add("@Minutes", SqlDbType.Int).Value = minutes;
        settings.Parameters.Add("@Currency", SqlDbType.NVarChar, 60).Value = NullIfBlank(GetField(values, "Para birimi")) ?? "Türk Lirası (₺)";
        settings.Parameters.Add("@Timezone", SqlDbType.NVarChar, 120).Value = NullIfBlank(GetField(values, "Saat dilimi")) ?? "Europe/Istanbul";
        if (Convert.ToInt32(await settings.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
            return Results.NotFound(new { error = "Sistem ayarları bulunamadı." });
        return Results.NoContent();
    }
    if (key.Equals("notifications", StringComparison.OrdinalIgnoreCase))
    {
        bool ReadBool(string label) => bool.TryParse(GetField(values, label), out var result) && result;
        await using var settings = new SqlCommand(@"
UPDATE TOP(1) dbo.SistemAyarlari
SET BildirimYeniKursiyer=@NewStudent, BildirimGecikmisTaksit=@Overdue, BildirimYeniTalep=@NewRequest,
    BildirimAracBakimi=@Maintenance, BildirimSinavSonucu=@ExamResults, GuncellemeTarihi=SYSUTCDATETIME();
SELECT @@ROWCOUNT;", connection);
        settings.Parameters.Add("@NewStudent", SqlDbType.Bit).Value = ReadBool("Yeni kursiyer kaydı");
        settings.Parameters.Add("@Overdue", SqlDbType.Bit).Value = ReadBool("Gecikmiş taksitler");
        settings.Parameters.Add("@NewRequest", SqlDbType.Bit).Value = ReadBool("Yeni randevu talebi");
        settings.Parameters.Add("@Maintenance", SqlDbType.Bit).Value = ReadBool("Araç bakım tarihi yaklaştığında");
        settings.Parameters.Add("@ExamResults", SqlDbType.Bit).Value = ReadBool("Sınav sonuçları yayınlandığında");
        await settings.ExecuteNonQueryAsync();
        return Results.NoContent();
    }
    return Results.BadRequest(new { error = "Desteklenmeyen ayar bölümü." });
});

// Only serve the frontend files. Configuration and source files stay private.
var uiFiles = new HashSet<string>(StringComparer.OrdinalIgnoreCase)
{
    "index.html", "kursiyerler.html", "egitmenler.html", "takvim.html", "talepler.html", "araclar.html",
    "finans.html", "egitim.html", "raporlar.html", "mesajlar.html", "ayarlar.html", "login.html",
    "app.js", "page-shell.js", "page-content.js", "ui-actions.js", "login.js", "styles.css", "module.css", "ui-actions.css", "login.css"
};
app.MapGet("/", () => Results.File(Path.Combine(app.Environment.ContentRootPath, "index.html"), "text/html; charset=utf-8"));
app.MapGet("/{file}", (string file) => uiFiles.Contains(file)
    ? Results.File(Path.Combine(app.Environment.ContentRootPath, file), ContentType(file))
    : Results.NotFound());

app.Run();

static async Task<IResult> DeleteOrSoftDeactivateAsync(
    string connectionString,
    int id,
    string module,
    string tableName,
    string hardDeleteSql,
    string softDeactivateSql)
{
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    try
    {
        await using var deleteCommand = new SqlCommand(hardDeleteSql, connection);
        deleteCommand.Parameters.Add("@Id", SqlDbType.Int).Value = id;
        var affected = Convert.ToInt32(await deleteCommand.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
        if (affected == 0) return Results.NotFound();
        await WriteAuditLogAsync(connection, null, module, "delete", tableName, id.ToString(CultureInfo.InvariantCulture));
        return Results.NoContent();
    }
    catch (SqlException ex) when (ex.Number == 547)
    {
        await using var deactivateCommand = new SqlCommand(softDeactivateSql, connection);
        deactivateCommand.Parameters.Add("@Id", SqlDbType.Int).Value = id;
        var affected = Convert.ToInt32(await deactivateCommand.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
        if (affected == 0) return Results.NotFound();
        await WriteAuditLogAsync(connection, null, module, "deactivate", tableName, id.ToString(CultureInfo.InvariantCulture));
        return Results.NoContent();
    }
}

static async Task WriteAuditLogAsync(
    SqlConnection connection,
    SqlTransaction? transaction,
    string module,
    string action,
    string tableName,
    string? recordId)
{
    await using var log = new SqlCommand(
        "INSERT dbo.DenetimKayitlari(Modul, IslemTuru, TabloAdi, KayitID) VALUES(@Module, @Action, @TableName, @RecordID)",
        connection, transaction);
    log.Parameters.Add("@Module", SqlDbType.NVarChar, 60).Value = Limit(module, 60);
    log.Parameters.Add("@Action", SqlDbType.NVarChar, 40).Value = Limit(action, 40);
    log.Parameters.Add("@TableName", SqlDbType.NVarChar, 120).Value = Limit(tableName, 120);
    log.Parameters.Add("@RecordID", SqlDbType.NVarChar, 80).Value = (object?)recordId ?? DBNull.Value;
    await log.ExecuteNonQueryAsync();
}

static async Task<int> EnsureRoleIdAsync(SqlConnection connection, SqlTransaction? transaction, string roleName, string? permissions)
{
    await using var find = new SqlCommand("SELECT TOP(1) RolID FROM dbo.Roller WHERE RolAdi=@RolAdi", connection, transaction);
    find.Parameters.Add("@RolAdi", SqlDbType.NVarChar, 80).Value = Limit(roleName, 80);
    var found = await find.ExecuteScalarAsync();
    if (found is not null and not DBNull)
        return Convert.ToInt32(found, CultureInfo.InvariantCulture);

    await using var create = new SqlCommand(
        "INSERT dbo.Roller(RolAdi, YetkilerMetni) OUTPUT INSERTED.RolID VALUES(@RolAdi, @Yetkiler);",
        connection, transaction);
    create.Parameters.Add("@RolAdi", SqlDbType.NVarChar, 80).Value = Limit(roleName, 80);
    create.Parameters.Add("@Yetkiler", SqlDbType.NVarChar, -1).Value = (object?)permissions ?? DBNull.Value;
    return Convert.ToInt32(await create.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
}

static string HashPassword(string password)
{
    var salt = RandomNumberGenerator.GetBytes(16);
    var hash = Rfc2898DeriveBytes.Pbkdf2(password, salt, 210000, HashAlgorithmName.SHA256, 32);
    return $"PBKDF2-SHA256$210000${Convert.ToBase64String(salt)}${Convert.ToBase64String(hash)}";
}

static async Task<List<RecordDto>> LoadFinanceExpenses(string connectionString)
{
    var rows = new List<RecordDto>();
    await using var c = new SqlConnection(connectionString);
    await c.OpenAsync();
    await using var cmd = new SqlCommand(
        "SELECT GiderID, Kategori, GiderTarihi, IlgiliKisiVeyaKurum, Aciklama, Tutar, FisFaturaYolu, OlusturmaTarihi FROM dbo.Giderler ORDER BY GiderTarihi DESC, GiderID DESC", c);
    await using var r = await cmd.ExecuteReaderAsync();
    while (await r.ReadAsync())
    {
        var title = r.GetString(1);
        var status = "Kaydedildi";
        var created = r.GetDateTime(7);
        var values = new[]
        {
            Field("Kategori", title),
            Field("Tarih", r.GetDateTime(2).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
            Field("İlgili", NullableText(r, 3)),
            Field("Açıklama", NullableText(r, 4)),
            Field("Tutar", r.GetDecimal(5).ToString(CultureInfo.InvariantCulture)),
            Field("Belge", NullableText(r, 6))
        };
        rows.Add(new RecordDto($"expense:{r.GetInt32(0)}", "finans", "gider", title,
            JsonSerializer.SerializeToElement(new { values }), status, created, created));
    }
    return rows;
}

static async Task<List<RecordDto>> LoadEducationQuestions(string connectionString)
{
    var rows = new List<RecordDto>();
    await using var c = new SqlConnection(connectionString);
    await c.OpenAsync();
    await using var cmd = new SqlCommand(@"
SELECT SoruID, SoruMetni, Kategori, KonuBasligi, ZorlukSeviyesi,
       SecenekA, SecenekB, SecenekC, SecenekD, DogruCevap, Aciklama, OnayDurumu, OlusturmaTarihi
FROM dbo.SoruHavuzu
WHERE OnayDurumu <> N'Arşivlendi'
ORDER BY OlusturmaTarihi DESC, SoruID DESC", c);
    await using var r = await cmd.ExecuteReaderAsync();
    while (await r.ReadAsync())
    {
        var title = r.GetString(1);
        var status = r.GetString(11);
        var created = r.GetDateTime(12);
        var values = new[]
        {
            Field("Soru / içerik", title),
            Field("Kategori", r.GetString(2)),
            Field("Konu", NullableText(r, 3)),
            Field("Zorluk", r.GetString(4)),
            Field("A seçeneği", r.GetString(5)),
            Field("B seçeneği", r.GetString(6)),
            Field("C seçeneği", r.GetString(7)),
            Field("D seçeneği", r.GetString(8)),
            Field("Doğru cevap", r.GetString(9)),
            Field("Açıklama", NullableText(r, 10))
        };
        rows.Add(new RecordDto($"question:{r.GetInt32(0)}", "egitim", "soru", title,
            JsonSerializer.SerializeToElement(new { values }), status, created, created));
    }
    return rows;
}

static async Task<List<RecordDto>> LoadEducationExams(string connectionString)
{
    var rows = new List<RecordDto>();
    await using var c = new SqlConnection(connectionString);
    await c.OpenAsync();
    await using var cmd = new SqlCommand(@"
SELECT DenemeSinavID, SinavAdi, KonuKapsami, SoruSayisi, SureDakika, ZorlukSeviyesi, YayinDurumu, OlusturmaTarihi
FROM dbo.DenemeSinavlari
WHERE YayinDurumu <> N'Arşivlendi'
ORDER BY OlusturmaTarihi DESC, DenemeSinavID DESC", c);
    await using var r = await cmd.ExecuteReaderAsync();
    while (await r.ReadAsync())
    {
        var title = r.GetString(1);
        var status = r.GetString(6);
        var created = r.GetDateTime(7);
        var values = new[]
        {
            Field("Başlık", title),
            Field("Kategori", NullableText(r, 2)),
            Field("Soru sayısı", r.GetInt32(3).ToString(CultureInfo.InvariantCulture)),
            Field("Süre (dakika)", r.GetInt32(4).ToString(CultureInfo.InvariantCulture)),
            Field("Zorluk", r.GetString(5))
        };
        rows.Add(new RecordDto($"exam:{r.GetInt32(0)}", "egitim", "deneme-sınavı", title,
            JsonSerializer.SerializeToElement(new { values }), status, created, created));
    }
    return rows;
}

static async Task<List<RecordDto>> LoadNotifications(string connectionString)
{
    var rows = new List<RecordDto>();
    await using var c = new SqlConnection(connectionString);
    await c.OpenAsync();
    await using var cmd = new SqlCommand(@"
SELECT BildirimID, BildirimTuru, AliciTipi, AliciOzeti, Baslik, Icerik, Durum, OlusturmaTarihi
FROM dbo.Bildirimler
WHERE Durum <> N'İptal edildi'
ORDER BY OlusturmaTarihi DESC, BildirimID DESC", c);
    await using var r = await cmd.ExecuteReaderAsync();
    while (await r.ReadAsync())
    {
        var title = r.GetString(4);
        var status = r.GetString(6);
        var created = r.GetDateTime(7);
        var target = r.GetString(2);
        var summary = NullableText(r, 3);
        var values = new[]
        {
            Field("Bildirim türü", r.GetString(1)),
            Field("Alıcı seçimi", target),
            Field("Başlık", title),
            Field("Mesaj", r.GetString(5)),
            Field("Alıcı sayısı", string.IsNullOrWhiteSpace(summary) ? "1" : summary),
            Field("Durum", status)
        };
        rows.Add(new RecordDto($"notification:{r.GetInt32(0)}", "mesajlar", "bildirim", title,
            JsonSerializer.SerializeToElement(new { values }), status, created, created));
    }
    return rows;
}

static async Task<IResult> SaveExpenseRecordAsync(RecordInput input, string connectionString)
{
    var values = ReadFormValues(input.Payload);
    var requiredExpenseFields = new[] { "Araç / ilgili gider kalemi", "Kategori", "Tutar", "Tarih", "Fiş veya fatura" };
    var missingExpenseFields = requiredExpenseFields
        .Where(field => string.IsNullOrWhiteSpace(GetField(values, field)))
        .ToArray();
    if (missingExpenseFields.Length > 0)
        return Results.BadRequest(new { error = $"Şu alanlar zorunludur: {string.Join(", ", missingExpenseFields)}." });
    var category = NullIfBlank(GetField(values, "Kategori"));
    var amount = ParseMoney(GetField(values, "Tutar"));
    var date = ParseDate(GetField(values, "Tarih"));
    if (category is null || amount is null || amount <= 0)
        return Results.BadRequest(new { error = "Gider türü ve sıfırdan büyük tutar zorunludur." });
    if (date is null) return Results.BadRequest(new { error = "Geçerli bir gider tarihi girin." });
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var transaction = (SqlTransaction)await connection.BeginTransactionAsync();
    try
    {
        var related = NullIfBlank(GetField(values, "Araç / ilgili gider kalemi"))
            ?? NullIfBlank(GetField(values, "Kursiyer / ilgili kişi"))
            ?? NullIfBlank(GetField(values, "İlgili"));
        int? vehicleId = related is null ? null : await LookupIdAsync(connection, transaction, "dbo.Araclar", "AracID", "Plaka", related);
        int? instructorId = related is null ? null : await LookupIdAsync(connection, transaction, "dbo.Egitmenler", "EgitmenID", "AdSoyad", related);
        var document = NullIfBlank(GetField(values, "Fiş veya fatura")) ?? NullIfBlank(GetField(values, "Belge"));
        var requestedId = ParseEntityId(input.Id, "expense:");
        await using var command = new SqlCommand(requestedId.HasValue ? @"
UPDATE dbo.Giderler SET Kategori=@Category, GiderTarihi=@Date, IlgiliKisiVeyaKurum=@Related,
    IlgiliAracID=@Vehicle, IlgiliEgitmenID=@Instructor, Tutar=@Amount, Aciklama=@Description, FisFaturaYolu=@Document
WHERE GiderID=@Id;" : @"
INSERT dbo.Giderler(Kategori, GiderTarihi, IlgiliKisiVeyaKurum, IlgiliAracID, IlgiliEgitmenID, Tutar, Aciklama, FisFaturaYolu)
OUTPUT INSERTED.GiderID
VALUES(@Category, @Date, @Related, @Vehicle, @Instructor, @Amount, @Description, @Document);", connection, transaction);
        command.Parameters.Add("@Category", SqlDbType.NVarChar, 80).Value = Limit(category, 80);
        command.Parameters.Add("@Date", SqlDbType.Date).Value = date.Value;
        command.Parameters.Add("@Related", SqlDbType.NVarChar, 200).Value = (object?)LimitOrNull(related, 200) ?? DBNull.Value;
        command.Parameters.Add("@Vehicle", SqlDbType.Int).Value = (object?)vehicleId ?? DBNull.Value;
        command.Parameters.Add("@Instructor", SqlDbType.Int).Value = (object?)instructorId ?? DBNull.Value;
        var amountParameter = command.Parameters.Add("@Amount", SqlDbType.Decimal);
        amountParameter.Precision = 10;
        amountParameter.Scale = 2;
        amountParameter.Value = amount.Value;
        command.Parameters.Add("@Description", SqlDbType.NVarChar, 600).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Açıklama")), 600) ?? DBNull.Value;
        command.Parameters.Add("@Document", SqlDbType.NVarChar, 600).Value = (object?)LimitOrNull(document, 600) ?? DBNull.Value;
        int id;
        if (requestedId is int existingId)
        {
            command.Parameters.Add("@Id", SqlDbType.Int).Value = existingId;
            if (await command.ExecuteNonQueryAsync() == 0) return Results.NotFound(new { error = "Gider kaydı bulunamadı." });
            id = existingId;
        }
        else id = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
        await WriteAuditLogAsync(connection, transaction, "finans", requestedId.HasValue ? "update-expense" : "create-expense", "dbo.Giderler", id.ToString(CultureInfo.InvariantCulture));
        await transaction.CommitAsync();
        return Results.Ok(new { id = $"expense:{id}", module = "finans", recordType = "gider", title = category, status = "Kaydedildi", savedTo = "dbo.Giderler" });
    }
    catch
    {
        await transaction.RollbackAsync();
        throw;
    }
}

static async Task<IResult> SaveQuestionRecordAsync(RecordInput input, string connectionString)
{
    var values = ReadFormValues(input.Payload);
    var question = NullIfBlank(GetField(values, "Soru / içerik")) ?? NullIfBlank(GetField(values, "Başlık"));
    var category = NullIfBlank(GetField(values, "Kategori")) ?? "Trafik ve çevre";
    var optionA = NullIfBlank(GetField(values, "A seçeneği"));
    var optionB = NullIfBlank(GetField(values, "B seçeneği"));
    var optionC = NullIfBlank(GetField(values, "C seçeneği"));
    var optionD = NullIfBlank(GetField(values, "D seçeneği"));
    var correct = NullIfBlank(GetField(values, "Doğru cevap"));
    if (question is null || optionA is null || optionB is null || optionC is null || optionD is null || correct is null)
        return Results.BadRequest(new { error = "Soru metni, dört seçenek ve doğru cevap zorunludur." });
    var correctChar = correct[..1].ToUpperInvariant();
    if (correctChar is not ("A" or "B" or "C" or "D"))
        return Results.BadRequest(new { error = "Doğru cevap A, B, C veya D olmalıdır." });

    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    var requestedId = ParseEntityId(input.Id, "question:");
    await using var command = new SqlCommand(requestedId.HasValue ? @"
UPDATE dbo.SoruHavuzu SET SoruMetni=@Question, Kategori=@Category, KonuBasligi=@Topic, ZorlukSeviyesi=@Difficulty,
    SecenekA=@A, SecenekB=@B, SecenekC=@C, SecenekD=@D, DogruCevap=@Correct, Aciklama=@Explanation
WHERE SoruID=@Id;" : @"
INSERT dbo.SoruHavuzu(SoruMetni, Kategori, KonuBasligi, ZorlukSeviyesi, SecenekA, SecenekB, SecenekC, SecenekD, DogruCevap, Aciklama, OnayDurumu)
OUTPUT INSERTED.SoruID
VALUES(@Question, @Category, @Topic, @Difficulty, @A, @B, @C, @D, @Correct, @Explanation, N'Onay bekliyor');", connection);
    command.Parameters.Add("@Question", SqlDbType.NVarChar, -1).Value = question;
    command.Parameters.Add("@Category", SqlDbType.NVarChar, 160).Value = Limit(category, 160);
    command.Parameters.Add("@Topic", SqlDbType.NVarChar, 240).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Konu")), 240) ?? DBNull.Value;
    command.Parameters.Add("@Difficulty", SqlDbType.NVarChar, 40).Value = Limit(NullIfBlank(GetField(values, "Zorluk")) ?? "Orta", 40);
    command.Parameters.Add("@A", SqlDbType.NVarChar, 500).Value = Limit(optionA, 500);
    command.Parameters.Add("@B", SqlDbType.NVarChar, 500).Value = Limit(optionB, 500);
    command.Parameters.Add("@C", SqlDbType.NVarChar, 500).Value = Limit(optionC, 500);
    command.Parameters.Add("@D", SqlDbType.NVarChar, 500).Value = Limit(optionD, 500);
    command.Parameters.Add("@Correct", SqlDbType.NChar, 1).Value = correctChar;
    command.Parameters.Add("@Explanation", SqlDbType.NVarChar, 1000).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Açıklama")), 1000) ?? DBNull.Value;
    int id;
    if (requestedId is int existingId)
    {
        command.Parameters.Add("@Id", SqlDbType.Int).Value = existingId;
        if (await command.ExecuteNonQueryAsync() == 0) return Results.NotFound(new { error = "Soru kaydı bulunamadı." });
        id = existingId;
    }
    else id = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
    await WriteAuditLogAsync(connection, null, "egitim", requestedId.HasValue ? "update-question" : "create-question", "dbo.SoruHavuzu", id.ToString(CultureInfo.InvariantCulture));
    return Results.Ok(new { id = $"question:{id}", module = "egitim", recordType = "soru", title = Limit(question, 240), status = "Onay bekliyor", savedTo = "dbo.SoruHavuzu" });
}

static async Task<IResult> SaveExamRecordAsync(RecordInput input, string connectionString)
{
    var values = ReadFormValues(input.Payload);
    var title = NullIfBlank(GetField(values, "Başlık"));
    if (title is null) return Results.BadRequest(new { error = "Deneme sınavı başlığı zorunludur." });
    var category = NullIfBlank(GetField(values, "Kategori")) ?? "Tüm teorik konular";
    var questionCount = int.TryParse(GetField(values, "Soru sayısı"), out var parsedCount) ? Math.Clamp(parsedCount, 1, 500) : 10;
    var duration = int.TryParse(GetField(values, "Süre (dakika)"), out var parsedDuration) ? Math.Clamp(parsedDuration, 1, 600) : 45;
    var difficulty = NullIfBlank(GetField(values, "Zorluk")) ?? "Orta";
    var questionIdsText = GetField(values, "Soru IDleri");
    var questionIdsParts = questionIdsText.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
    var questionIds = questionIdsParts.Select(value => int.TryParse(value, NumberStyles.Integer, CultureInfo.InvariantCulture, out var parsedId) ? parsedId : 0).ToArray();
    if (questionIds.Any(id => id <= 0) || questionIds.Distinct().Count() != questionIds.Length)
        return Results.BadRequest(new { error = "Sınav soruları geçersiz veya tekrar ediyor." });
    if (questionIds.Length > 0 && questionIds.Length != questionCount)
        return Results.BadRequest(new { error = $"Soru sayısı {questionCount} olmalı ve bu sayıda soru seçilmelidir." });
    var requestedId = ParseEntityId(input.Id, "exam:");
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var transaction = (SqlTransaction)await connection.BeginTransactionAsync();
    try
    {
        if (questionIds.Length > 0)
        {
            var parameterNames = string.Join(",", Enumerable.Range(0, questionIds.Length).Select(index => $"@Question{index}"));
            await using var validateQuestions = new SqlCommand($@"
SELECT COUNT(*) FROM dbo.SoruHavuzu
WHERE OnayDurumu=N'Onaylandı' AND SoruID IN ({parameterNames});", connection, transaction);
            for (var index = 0; index < questionIds.Length; index++)
                validateQuestions.Parameters.Add($"@Question{index}", SqlDbType.Int).Value = questionIds[index];
            var validCount = Convert.ToInt32(await validateQuestions.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
            if (validCount != questionIds.Length)
                return Results.BadRequest(new { error = "Seçilen sorulardan biri artık onaylı soru havuzunda bulunmuyor. Soruları yenileyip tekrar deneyin." });
        }

        await using var command = new SqlCommand(requestedId.HasValue ? @"
UPDATE dbo.DenemeSinavlari SET SinavAdi=@Title, KonuKapsami=@Category, SoruSayisi=@Count, SureDakika=@Duration, ZorlukSeviyesi=@Difficulty
WHERE DenemeSinavID=@Id;" : @"
INSERT dbo.DenemeSinavlari(SinavAdi, KonuKapsami, SoruSayisi, SureDakika, ZorlukSeviyesi, YayinDurumu)
OUTPUT INSERTED.DenemeSinavID
VALUES(@Title, @Category, @Count, @Duration, @Difficulty, N'Taslak');", connection, transaction);
        command.Parameters.Add("@Title", SqlDbType.NVarChar, 240).Value = Limit(title, 240);
        command.Parameters.Add("@Category", SqlDbType.NVarChar, 200).Value = Limit(category, 200);
        command.Parameters.Add("@Count", SqlDbType.Int).Value = questionCount;
        command.Parameters.Add("@Duration", SqlDbType.Int).Value = duration;
        command.Parameters.Add("@Difficulty", SqlDbType.NVarChar, 40).Value = Limit(difficulty, 40);
        int id;
        if (requestedId is int existingId)
        {
            command.Parameters.Add("@Id", SqlDbType.Int).Value = existingId;
            if (await command.ExecuteNonQueryAsync() == 0) return Results.NotFound(new { error = "Deneme sınavı kaydı bulunamadı." });
            id = existingId;
            if (questionIdsText.Length > 0)
            {
                await using var deleteQuestions = new SqlCommand("DELETE dbo.DenemeSinaviSorulari WHERE DenemeSinavID=@ExamID;", connection, transaction);
                deleteQuestions.Parameters.Add("@ExamID", SqlDbType.Int).Value = id;
                await deleteQuestions.ExecuteNonQueryAsync();
            }
        }
        else id = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);

        for (var index = 0; index < questionIds.Length; index++)
        {
            await using var link = new SqlCommand(@"
INSERT dbo.DenemeSinaviSorulari(DenemeSinavID, SoruID, SoruSirasi)
VALUES(@ExamID, @QuestionID, @Order);", connection, transaction);
            link.Parameters.Add("@ExamID", SqlDbType.Int).Value = id;
            link.Parameters.Add("@QuestionID", SqlDbType.Int).Value = questionIds[index];
            link.Parameters.Add("@Order", SqlDbType.Int).Value = index + 1;
            await link.ExecuteNonQueryAsync();
        }
        await WriteAuditLogAsync(connection, transaction, "egitim", requestedId.HasValue ? "update-exam" : "create-exam", "dbo.DenemeSinavlari", id.ToString(CultureInfo.InvariantCulture));
        await transaction.CommitAsync();
        return Results.Ok(new { id = $"exam:{id}", module = "egitim", recordType = "deneme-sınavı", title, status = "Taslak", savedTo = "dbo.DenemeSinavlari" });
    }
    catch
    {
        await transaction.RollbackAsync();
        throw;
    }
}

static async Task<IResult> SaveNotificationRecordAsync(RecordInput input, string connectionString)
{
    var values = ReadFormValues(input.Payload);
    var type = NullIfBlank(GetField(values, "Bildirim türü"));
    var target = NullIfBlank(GetField(values, "Alıcı seçimi"));
    var title = NullIfBlank(GetField(values, "Başlık"));
    var message = NullIfBlank(GetField(values, "Mesaj")) ?? NullIfBlank(GetField(values, "Mesaj içeriği"));
    if (type is null || target is null || title is null || message is null)
        return Results.BadRequest(new { error = "Bildirim türü, alıcı, başlık ve mesaj zorunludur." });
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    int? targetPersonId = null;
    int targetCount = 1;
    if (target.Contains("eğitmen", StringComparison.OrdinalIgnoreCase) && !target.Contains("tüm", StringComparison.OrdinalIgnoreCase))
    {
        await using var lookup = new SqlCommand("SELECT TOP(1) EgitmenID FROM dbo.Egitmenler WHERE AdSoyad=@Name", connection);
        lookup.Parameters.Add("@Name", SqlDbType.NVarChar, 240).Value = target;
        var found = await lookup.ExecuteScalarAsync();
        targetPersonId = found is null or DBNull ? null : Convert.ToInt32(found, CultureInfo.InvariantCulture);
    }
    else if (target.Contains("kursiyer", StringComparison.OrdinalIgnoreCase) && !target.Contains("tüm", StringComparison.OrdinalIgnoreCase))
    {
        await using var lookup = new SqlCommand("SELECT TOP(1) KursiyerID FROM dbo.Kursiyerler WHERE LTRIM(RTRIM(CONCAT(Ad,N' ',Soyad)))=@Name ORDER BY KursiyerID", connection);
        lookup.Parameters.Add("@Name", SqlDbType.NVarChar, 240).Value = target;
        var found = await lookup.ExecuteScalarAsync();
        targetPersonId = found is null or DBNull ? null : Convert.ToInt32(found, CultureInfo.InvariantCulture);
    }
    else if (target.Contains("tüm eğitmen", StringComparison.OrdinalIgnoreCase))
    {
        await using var count = new SqlCommand("SELECT COUNT(*) FROM dbo.Egitmenler WHERE CalismaDurumu NOT IN(N'Pasif',N'Ayrıldı')", connection);
        targetCount = Convert.ToInt32(await count.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
    }
    else if (target.Contains("tüm kursiyer", StringComparison.OrdinalIgnoreCase))
    {
        await using var count = new SqlCommand("SELECT COUNT(*) FROM dbo.Kursiyerler", connection);
        targetCount = Convert.ToInt32(await count.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
    }

    var summary = Math.Max(1, targetCount).ToString(CultureInfo.InvariantCulture);
    var requestedId = ParseEntityId(input.Id, "notification:");
    await using var command = new SqlCommand(requestedId.HasValue ? @"
UPDATE dbo.Bildirimler SET BildirimTuru=@Type, Baslik=@Title, Icerik=@Message, AliciTipi=@Target,
    HedefKisiID=@TargetPersonId, AliciOzeti=@Summary, Durum=N'Gönderildi'
WHERE BildirimID=@Id;" : @"
INSERT dbo.Bildirimler(BildirimTuru, Baslik, Icerik, AliciTipi, HedefKisiID, AliciOzeti, Durum)
OUTPUT INSERTED.BildirimID
VALUES(@Type, @Title, @Message, @Target, @TargetPersonId, @Summary, N'Gönderildi');", connection);
    command.Parameters.Add("@Type", SqlDbType.NVarChar, 80).Value = Limit(type, 80);
    command.Parameters.Add("@Title", SqlDbType.NVarChar, 240).Value = Limit(title, 240);
    command.Parameters.Add("@Message", SqlDbType.NVarChar, 1000).Value = Limit(message, 1000);
    command.Parameters.Add("@Target", SqlDbType.NVarChar, 60).Value = Limit(target, 60);
    command.Parameters.Add("@TargetPersonId", SqlDbType.Int).Value = (object?)targetPersonId ?? DBNull.Value;
    command.Parameters.Add("@Summary", SqlDbType.NVarChar, 120).Value = summary;
    int id;
    if (requestedId is int existingId)
    {
        command.Parameters.Add("@Id", SqlDbType.Int).Value = existingId;
        if (await command.ExecuteNonQueryAsync() == 0) return Results.NotFound(new { error = "Bildirim kaydı bulunamadı." });
        id = existingId;
    }
    else id = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
    await WriteAuditLogAsync(connection, null, "mesajlar", requestedId.HasValue ? "update-notification" : "create-notification", "dbo.Bildirimler", id.ToString(CultureInfo.InvariantCulture));
    return Results.Ok(new { id = $"notification:{id}", module = "mesajlar", recordType = "bildirim", title, status = "Gönderildi", savedTo = "dbo.Bildirimler" });
}

static async Task<IResult> SaveUserRecordAsync(RecordInput input, string connectionString)
{
    var values = ReadFormValues(input.Payload);
    var fullName = NullIfBlank(GetField(values, "Ad soyad"));
    var email = NullIfBlank(GetField(values, "E-posta"));
    var role = NullIfBlank(GetField(values, "Rol"));
    var password = GetField(values, "Geçici şifre");
    var requestedId = ParseEntityId(input.Id, "user:");
    if (fullName is null || email is null || role is null || (requestedId is null && password.Length < 8) || (password.Length > 0 && password.Length < 8))
        return Results.BadRequest(new { error = "Ad soyad, e-posta ve rol zorunludur. Yeni kullanıcı için en az 8 karakterli geçici şifre girin." });

    var passwordHash = password.Length >= 8 ? HashPassword(password) : null;
    var permissions = NullIfBlank(GetField(values, "Yetkiler"));
    var status = NullIfBlank(GetField(values, "Durum")) ?? "Aktif";
    if (status is not ("Aktif" or "Pasif")) status = "Aktif";

    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    var roleId = await EnsureRoleIdAsync(connection, null, role, permissions);

    await using var command = new SqlCommand(requestedId.HasValue ? @"
UPDATE dbo.Kullanicilar SET RolID=@RolID, AdSoyad=@Name, Eposta=@Email,
    SifreHash=COALESCE(@Hash,SifreHash), Gorev=@JobTitle, Durum=@Status
WHERE KullaniciID=@Id;" : @"
INSERT dbo.Kullanicilar(RolID, AdSoyad, Eposta, SifreHash, Gorev, Durum)
OUTPUT INSERTED.KullaniciID
VALUES(@RolID, @Name, @Email, @Hash, @JobTitle, @Status);", connection);
    command.Parameters.Add("@RolID", SqlDbType.Int).Value = roleId;
    command.Parameters.Add("@Name", SqlDbType.NVarChar, 240).Value = Limit(fullName, 240);
    command.Parameters.Add("@Email", SqlDbType.NVarChar, 300).Value = Limit(email, 300);
    command.Parameters.Add("@Hash", SqlDbType.NVarChar, 500).Value = (object?)passwordHash ?? DBNull.Value;
    command.Parameters.Add("@JobTitle", SqlDbType.NVarChar, 160).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Görev")) ?? role, 160) ?? DBNull.Value;
    command.Parameters.Add("@Status", SqlDbType.NVarChar, 40).Value = status;
    if (requestedId is int existingId) command.Parameters.Add("@Id", SqlDbType.Int).Value = existingId;
    try
    {
        int id;
        if (requestedId is int existingUserId)
        {
            if (await command.ExecuteNonQueryAsync() == 0) return Results.NotFound(new { error = "Kullanıcı kaydı bulunamadı." });
            id = existingUserId;
        }
        else id = Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
        await WriteAuditLogAsync(connection, null, "ayarlar", requestedId.HasValue ? "update-user" : "create-user", "dbo.Kullanicilar", id.ToString(CultureInfo.InvariantCulture));
        return Results.Ok(new { id = $"user:{id}", module = "ayarlar", recordType = "kullanıcı", title = fullName, status, savedTo = "dbo.Kullanicilar" });
    }
    catch (SqlException error) when (error.Number is 2601 or 2627)
    {
        return Results.Conflict(new { error = "Bu e-posta adresiyle bir kullanıcı zaten kayıtlı." });
    }
}

static async Task<IResult> SaveRequestStatusAsync(RecordInput input, string connectionString)
{
    var requestId = ParseEntityId(input.Id, "request:");
    if (requestId is null) return Results.BadRequest(new { error = "Durumu değiştirilecek kayıt, RandevuTalepleri tablosunda bulunamadı." });
    var values = ReadFormValues(input.Payload);
    var status = Limit(NullIfBlank(GetField(values, "Durum")) ?? NullIfBlank(input.Status) ?? "Bekliyor", 60);
    var reason = NullIfBlank(GetField(values, "Ret nedeni")) ?? NullIfBlank(GetField(values, "Açıklama"));
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var command = new SqlCommand(@"
UPDATE dbo.RandevuTalepleri
SET Durum=@Status, RetNedeni=@Reason, IncelemeTarihi=SYSUTCDATETIME()
WHERE TalepID=@Id;
SELECT @@ROWCOUNT;", connection);
    command.Parameters.Add("@Status", SqlDbType.NVarChar, 60).Value = status;
    command.Parameters.Add("@Reason", SqlDbType.NVarChar, 1000).Value = (object?)LimitOrNull(reason, 1000) ?? DBNull.Value;
    command.Parameters.Add("@Id", SqlDbType.Int).Value = requestId.Value;
    if (Convert.ToInt32(await command.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
        return Results.NotFound(new { error = "Randevu talebi bulunamadı." });
    await WriteAuditLogAsync(connection, null, "talepler", "update-status", "dbo.RandevuTalepleri", requestId.Value.ToString(CultureInfo.InvariantCulture));
    return Results.Ok(new { id = input.Id, module = "talepler", recordType = "talep", title = input.Title, status, savedTo = "dbo.RandevuTalepleri" });
}

static async Task<List<RecordDto>?> LoadDomainRecords(string module, string connectionString, int limit)
{
    var rows = new List<RecordDto>();
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    string sql = module.ToLowerInvariant() switch
    {
        "araclar" => @"
SELECT TOP (@Limit) a.AracID, a.Plaka, a.Marka, a.Model, a.ModelYili, a.AracDurumu,
       a.SigortaBitisTarihi, a.MuayeneTarihi, a.SonBakimTarihi, a.SonrakiBakimTarihi,
       a.VitesTipi, e.AdSoyad, a.OlusturmaTarihi
FROM dbo.Araclar a
LEFT JOIN dbo.Egitmenler e ON e.EgitmenID = a.AtananEgitmenID
ORDER BY a.OlusturmaTarihi DESC, a.AracID DESC;",
        "takvim" => @"
SELECT TOP (@Limit) d.DersID, CONCAT(k.Ad, N' ', k.Soyad), e.AdSoyad, COALESCE(a.Plaka, N''),
       d.DersTarihi, d.BaslangicSaati, d.BitisSaati, d.DersDurumu, d.Aciklama, d.DersKonusu, d.OlusturmaTarihi
FROM dbo.DireksiyonDersleri d
JOIN dbo.Kursiyerler k ON k.KursiyerID = d.KursiyerID
JOIN dbo.Egitmenler e ON e.EgitmenID = d.EgitmenID
LEFT JOIN dbo.Araclar a ON a.AracID = d.AracID
ORDER BY d.DersTarihi DESC, d.BaslangicSaati DESC;",
        "finans" => @"
SELECT TOP (@Limit) o.OdemeID, CONCAT(k.Ad, N' ', k.Soyad), o.Tutar, o.OdemeTarihi,
       o.OdemeYontemi, o.OdemeDurumu, o.Aciklama, o.OlusturmaTarihi,
       CASE WHEN k.KursUcreti - COALESCE((SELECT SUM(o2.Tutar) FROM dbo.Odemeler o2 WHERE o2.KursiyerID=k.KursiyerID AND o2.OdemeDurumu IN (N'Tahsil edildi', N'Kısmi ödeme')), 0) < 0 THEN 0
            ELSE k.KursUcreti - COALESCE((SELECT SUM(o2.Tutar) FROM dbo.Odemeler o2 WHERE o2.KursiyerID=k.KursiyerID AND o2.OdemeDurumu IN (N'Tahsil edildi', N'Kısmi ödeme')), 0) END
FROM dbo.Odemeler o
JOIN dbo.Kursiyerler k ON k.KursiyerID = o.KursiyerID
ORDER BY o.OdemeTarihi DESC, o.OdemeID DESC;",
        "egitim" => @"
SELECT TOP (@Limit) IcerikID, Baslik, Kategori, IcerikTuru, SureDakika, Aciklama, DosyaYolu, YayinDurumu, OlusturmaTarihi
FROM dbo.EgitimIcerikleri
WHERE YayinDurumu <> N'Arşivlendi'
ORDER BY OlusturmaTarihi DESC, IcerikID DESC;",
        "mesajlar" => @"
SELECT TOP (@Limit) MesajID, AliciTuru, AliciAdi, Konu, MesajIcerigi, GonderimTuru, GonderimTarihi
FROM dbo.Mesajlar
ORDER BY GonderimTarihi DESC, MesajID DESC;",
        "talepler" => @"
SELECT TOP (@Limit) t.TalepID, CONCAT(k.Ad, N' ', k.Soyad), t.TalepEdilenTarih, t.TalepEdilenSaat,
       e.AdSoyad, COALESCE(a.Plaka, N''), t.DersKonusu, t.Durum, t.RetNedeni, t.OlusturmaTarihi
FROM dbo.RandevuTalepleri t
JOIN dbo.Kursiyerler k ON k.KursiyerID = t.KursiyerID
JOIN dbo.Egitmenler e ON e.EgitmenID = t.EgitmenID
LEFT JOIN dbo.Araclar a ON a.AracID = t.AracID
ORDER BY t.OlusturmaTarihi DESC, t.TalepID DESC;",
        _ => ""
    };
    if (string.IsNullOrEmpty(sql)) return null;

    await using var command = new SqlCommand(sql, connection);
    command.Parameters.Add("@Limit", SqlDbType.Int).Value = limit;
    await using var reader = await command.ExecuteReaderAsync();
    while (await reader.ReadAsync())
    {
        string id, title, status;
        object[] values;
        DateTime created;
        switch (module.ToLowerInvariant())
        {
            case "araclar":
                id = $"vehicle:{reader.GetInt32(0)}";
                title = $"{reader.GetString(2)} {reader.GetString(3)}";
                status = reader.GetString(5);
                created = reader.GetDateTime(12);
                values = [
                    Field("Plaka", reader.GetString(1)),
                    Field("Marka", reader.GetString(2)),
                    Field("Model", reader.GetString(3)),
                    Field("Model yılı", reader.IsDBNull(4) ? "" : reader.GetInt32(4).ToString(CultureInfo.InvariantCulture)),
                    Field("Araç durumu", status),
                    Field("Sigorta bitiş tarihi", NullableDate(reader, 6)),
                    Field("Muayene tarihi", NullableDate(reader, 7)),
                    Field("Son bakım tarihi", NullableDate(reader, 8)),
                    Field("Sonraki bakım tarihi", NullableDate(reader, 9)),
                    Field("Vites", reader.GetString(10)),
                    Field("Atanan eğitmen", NullableText(reader, 11))
                ];
                break;
            case "takvim":
                id = $"lesson:{reader.GetInt32(0)}";
                title = $"{reader.GetString(1)} · {reader.GetDateTime(4):yyyy-MM-dd}";
                status = reader.GetString(7);
                created = reader.GetDateTime(10);
                values = [
                    Field("Kursiyer", reader.GetString(1)),
                    Field("Eğitmen", reader.GetString(2)),
                    Field("Araç / plaka", reader.GetString(3)),
                    Field("Tarih", reader.GetDateTime(4).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
                    Field("Başlangıç saati", reader.GetTimeSpan(5).ToString(@"hh\:mm")),
                    Field("Bitiş saati", reader.GetTimeSpan(6).ToString(@"hh\:mm")),
                    Field("Ders durumu", status),
                    Field("Açıklama", NullableText(reader, 8)),
                    Field("Ders konusu", reader.GetString(9))
                ];
                break;
            case "talepler":
                id = $"request:{reader.GetInt32(0)}";
                title = reader.GetString(1);
                status = reader.GetString(7);
                created = reader.GetDateTime(9);
                var personName = reader.GetString(1);
                values = [
                    Field("Kursiyer", personName),
                    Field("Tarih", reader.GetDateTime(2).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
                    Field("Saat", reader.GetTimeSpan(3).ToString(@"hh\:mm")),
                    Field("Eğitmen", reader.GetString(4)),
                    Field("Araç", reader.GetString(5)),
                    Field("Ders konusu", reader.GetString(6)),
                    Field("Durum", status),
                    Field("Ret nedeni", NullableText(reader, 8))
                ];
                rows.Add(new RecordDto(id, module, "talep", title,
                    JsonSerializer.SerializeToElement(new { values, requestStatus = status, personName, reason = NullableText(reader, 8) }),
                    status, created, created));
                continue;
            case "finans":
                id = $"payment:{reader.GetInt32(0)}";
                title = reader.GetString(1);
                status = reader.GetString(5);
                created = reader.GetDateTime(7);
                values = [
                    Field("Kursiyer", reader.GetString(1)),
                    Field("Tutar", reader.GetDecimal(2).ToString(CultureInfo.InvariantCulture)),
                    Field("Ödeme tarihi", reader.GetDateTime(3).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)),
                    Field("Ödeme yöntemi", reader.GetString(4)),
                    Field("Ödeme durumu", status),
                    Field("Açıklama", NullableText(reader, 6)),
                    Field("Kalan borç", reader.GetDecimal(8).ToString(CultureInfo.InvariantCulture))
                ];
                break;
            case "egitim":
                id = $"content:{reader.GetInt32(0)}";
                title = reader.GetString(1);
                status = reader.GetString(7);
                created = reader.GetDateTime(8);
                values = [
                    Field("Başlık", title),
                    Field("Kategori / konu", reader.GetString(2)),
                    Field("İçerik türü", reader.GetString(3)),
                    Field("Süre", reader.GetInt32(4).ToString(CultureInfo.InvariantCulture)),
                    Field("Açıklama", NullableText(reader, 5)),
                    Field("PDF, video veya görsel dosyası", NullableText(reader, 6)),
                    Field("Yayın durumu", status)
                ];
                break;
            default:
                id = $"message:{reader.GetInt32(0)}";
                title = reader.GetString(3);
                status = "Gönderildi";
                created = reader.GetDateTime(6);
                values = [
                    Field("Alıcı türü", reader.GetString(1)),
                    Field("Kursiyer / eğitmen seçimi", reader.GetString(2)),
                    Field("Konu", title),
                    Field("Mesaj içeriği", reader.GetString(4)),
                    Field("Gönderim türü", reader.GetString(5))
                ];
                break;
        }
        rows.Add(new RecordDto(id, module, module, title, JsonSerializer.SerializeToElement(new { values }), status, created, created));
    }
    return rows;
}

static async Task<IResult> SaveDomainRecordAsync(RecordInput input, string connectionString)
{
    var module = input.Module!.ToLowerInvariant();
    var values = ReadFormValues(input.Payload);
    var idPrefix = module switch
    {
        "araclar" => "vehicle:",
        "takvim" => "lesson:",
        "finans" => "payment:",
        "egitim" => "content:",
        _ => "message:"
    };
    var entityId = ParseEntityId(input.Id, idPrefix);
    await using var connection = new SqlConnection(connectionString);
    await connection.OpenAsync();
    await using var transaction = (SqlTransaction)await connection.BeginTransactionAsync();
    try
    {
        int id;
        decimal? remainingBalance = null;
        var savedRecipientCount = 1;
        var action = entityId.HasValue ? "update" : "create";
        if (module == "araclar")
        {
            var requiredVehicleFields = new[]
            {
                "Plaka", "Marka", "Model", "Model yılı", "Araç durumu", "Sigorta bitiş tarihi",
                "Muayene tarihi", "Son bakım tarihi", "Sonraki bakım tarihi"
            };
            var missingVehicleFields = requiredVehicleFields
                .Where(field => string.IsNullOrWhiteSpace(GetField(values, field)))
                .ToArray();
            if (missingVehicleFields.Length > 0)
                return Results.BadRequest(new { error = $"Şu alanlar zorunludur: {string.Join(", ", missingVehicleFields)}." });

            var plate = GetField(values, "Plaka");
            var brand = GetField(values, "Marka");
            var model = GetField(values, "Model");
            if (!int.TryParse(GetField(values, "Model yılı"), out var year) || year < 1900 || year > DateTime.Today.Year + 2)
                return Results.BadRequest(new { error = "Geçerli bir model yılı girin." });
            foreach (var field in new[] { "Sigorta bitiş tarihi", "Muayene tarihi", "Son bakım tarihi", "Sonraki bakım tarihi" })
                if (ParseDate(GetField(values, field)) is null)
                    return Results.BadRequest(new { error = $"{field} için geçerli bir tarih girin." });
            var status = GetField(values, "Araç durumu");
            if (status is not ("Aktif" or "Pasif" or "Bakımda" or "Kullanım dışı"))
                return Results.BadRequest(new { error = "Geçerli bir araç durumu seçin." });
            var instructorName = NullIfBlank(GetField(values, "Atanan eğitmen"));
            int? instructorId = instructorName is null ? null : await LookupIdAsync(connection, transaction, "dbo.Egitmenler", "EgitmenID", "AdSoyad", instructorName);
            if (instructorName is not null && instructorId is null)
                return Results.BadRequest(new { error = "Atanan eğitmen veritabanında bulunamadı." });
            if (entityId is int existing)
            {
                await using var cmd = new SqlCommand(@"
UPDATE dbo.Araclar
SET Plaka=@Plate, Marka=@Brand, Model=@Model, ModelYili=@Year, AracDurumu=@Status,
    SigortaBitisTarihi=@Insurance, MuayeneTarihi=@Inspection, SonBakimTarihi=@LastMaintenance,
    SonrakiBakimTarihi=@NextMaintenance, AtananEgitmenID=@InstructorID, GuncellemeTarihi=SYSUTCDATETIME()
WHERE AracID=@Id;
SELECT @@ROWCOUNT;", connection, transaction);
                AddVehicleParameters(cmd, values, plate, brand, model, year, status, instructorId);
                cmd.Parameters.Add("@Id", SqlDbType.Int).Value = existing;
                if (Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
                    return Results.NotFound(new { error = "Araç bulunamadı." });
                id = existing;
            }
            else
            {
                await using var cmd = new SqlCommand(@"
INSERT dbo.Araclar(Plaka, Marka, Model, ModelYili, AracDurumu, SigortaBitisTarihi, MuayeneTarihi, SonBakimTarihi, SonrakiBakimTarihi, AtananEgitmenID, AvatarRengi)
OUTPUT INSERTED.AracID
VALUES(@Plate, @Brand, @Model, @Year, @Status, @Insurance, @Inspection, @LastMaintenance, @NextMaintenance, @InstructorID, N'avatar-lilac');", connection, transaction);
                AddVehicleParameters(cmd, values, plate, brand, model, year, status, instructorId);
                id = Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
            }
        }
        else if (module == "takvim")
        {
            var requiredLessonFields = new[]
            {
                "Kursiyer", "Eğitmen", "Tarih", "Başlangıç saati", "Bitiş saati", "Ders durumu"
            };
            var missingLessonFields = requiredLessonFields
                .Where(field => string.IsNullOrWhiteSpace(GetField(values, field)))
                .ToArray();
            if (missingLessonFields.Length > 0)
                return Results.BadRequest(new { error = $"Şu alanlar zorunludur: {string.Join(", ", missingLessonFields)}." });

            var studentName = GetField(values, "Kursiyer");
            var instructorName = GetField(values, "Eğitmen");
            var studentId = await LookupStudentIdAsync(connection, transaction, studentName);
            var instructorId = await LookupIdAsync(connection, transaction, "dbo.Egitmenler", "EgitmenID", "AdSoyad", instructorName);
            if (studentId is null || instructorId is null)
                return Results.BadRequest(new { error = "Kursiyer ve eğitmen, kayıtlı listeden seçilmelidir." });
            var date = ParseDate(GetField(values, "Tarih"));
            var start = ParseTime(GetField(values, "Başlangıç saati"));
            var end = ParseTime(GetField(values, "Bitiş saati"));
            if (date is null) return Results.BadRequest(new { error = "Geçerli bir ders tarihi girin." });
            if (start is null || end is null) return Results.BadRequest(new { error = "Geçerli başlangıç ve bitiş saatleri girin." });
            if (end <= start || end >= TimeSpan.FromDays(1))
                return Results.BadRequest(new { error = "Ders bitiş saati başlangıç saatinden sonra olmalıdır." });
            var vehicleName = NullIfBlank(GetField(values, "Araç / plaka"));
            int? vehicleId = vehicleName is null ? null : await LookupIdAsync(connection, transaction, "dbo.Araclar", "AracID", "Plaka", vehicleName);
            if (vehicleName is not null && vehicleId is null)
                return Results.BadRequest(new { error = "Seçilen araç veritabanında bulunamadı." });
            var status = NullIfBlank(GetField(values, "Ders durumu")) ?? "Planlandı";
            if (status is not ("Planlandı" or "Devam ediyor" or "Tamamlandı" or "Ertelendi" or "İptal edildi"))
                return Results.BadRequest(new { error = "Geçerli bir ders durumu seçin." });
            if (entityId is int existing)
            {
                await using var cmd = new SqlCommand(@"
UPDATE dbo.DireksiyonDersleri
SET KursiyerID=@StudentID, EgitmenID=@InstructorID, AracID=@VehicleID, DersTarihi=@Date,
    BaslangicSaati=@StartTime, BitisSaati=@EndTime, DersDurumu=@Status, Aciklama=@Description,
    DersKonusu=@Topic, GuncellemeTarihi=SYSUTCDATETIME()
WHERE DersID=@Id;
SELECT @@ROWCOUNT;", connection, transaction);
                AddLessonParameters(cmd, values, studentId.Value, instructorId.Value, vehicleId, date.Value, start.Value, end.Value, status);
                cmd.Parameters.Add("@Id", SqlDbType.Int).Value = existing;
                if (Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
                    return Results.NotFound(new { error = "Ders kaydı bulunamadı." });
                id = existing;
            }
            else
            {
                await using var cmd = new SqlCommand(@"
INSERT dbo.DireksiyonDersleri(KursiyerID, EgitmenID, AracID, DersTarihi, BaslangicSaati, BitisSaati, DersDurumu, Aciklama, DersKonusu, Konum)
OUTPUT INSERTED.DersID
VALUES(@StudentID, @InstructorID, @VehicleID, @Date, @StartTime, @EndTime, @Status, @Description, @Topic, N'Sürücü kursu önü');", connection, transaction);
                AddLessonParameters(cmd, values, studentId.Value, instructorId.Value, vehicleId, date.Value, start.Value, end.Value, status);
                id = Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
            }
        }
        else if (module == "finans")
        {
            var studentName = GetField(values, "Kursiyer");
            if (string.IsNullOrWhiteSpace(studentName)) studentName = GetField(values, "Kursiyer / ilgili kişi");
            if (string.IsNullOrWhiteSpace(studentName))
                return Results.BadRequest(new { error = "Kursiyer alanı zorunludur." });
            var requiredPaymentFields = new[] { "Tutar", "Ödeme tarihi", "Ödeme yöntemi", "Ödeme durumu" };
            var missingPaymentFields = requiredPaymentFields
                .Where(field => string.IsNullOrWhiteSpace(GetField(values, field)))
                .ToArray();
            if (missingPaymentFields.Length > 0)
                return Results.BadRequest(new { error = $"Şu alanlar zorunludur: {string.Join(", ", missingPaymentFields)}." });
            var studentId = await LookupStudentIdAsync(connection, transaction, studentName);
            if (studentId is null)
                return Results.BadRequest(new { error = "Ödeme için kayıtlı kursiyer seçilmelidir." });
            var amount = ParseMoney(GetField(values, "Tutar"));
            if (amount is null || amount <= 0)
                return Results.BadRequest(new { error = "Geçerli bir ödeme tutarı girin." });
            var paymentDate = ParseDate(GetField(values, "Ödeme tarihi"));
            if (paymentDate is null) return Results.BadRequest(new { error = "Geçerli bir ödeme tarihi girin." });
            var method = GetField(values, "Ödeme yöntemi");
            if (method is not ("Nakit" or "Banka kartı" or "Havale / EFT"))
                return Results.BadRequest(new { error = "Geçerli bir ödeme yöntemi seçin." });
            var status = GetField(values, "Ödeme durumu");
            if (status is not ("Tahsil edildi" or "Bekliyor" or "Kısmi ödeme" or "İptal edildi"))
                return Results.BadRequest(new { error = "Geçerli bir ödeme durumu seçin." });
            var description = NullIfBlank(GetField(values, "Açıklama"));
            if (entityId is int existing)
            {
                await using var cmd = new SqlCommand(@"
UPDATE dbo.Odemeler
SET KursiyerID=@StudentID, Tutar=@Amount, OdemeTarihi=@Date, OdemeYontemi=@Method, OdemeDurumu=@Status, Aciklama=@Description
WHERE OdemeID=@Id;
SELECT @@ROWCOUNT;", connection, transaction);
                AddPaymentParameters(cmd, studentId.Value, amount.Value, paymentDate.Value, method, status, description);
                cmd.Parameters.Add("@Id", SqlDbType.Int).Value = existing;
                if (Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
                    return Results.NotFound(new { error = "Ödeme kaydı bulunamadı." });
                id = existing;
            }
            else
            {
                await using var cmd = new SqlCommand(@"
INSERT dbo.Odemeler(KursiyerID, Tutar, OdemeTarihi, OdemeYontemi, OdemeDurumu, Aciklama)
OUTPUT INSERTED.OdemeID
VALUES(@StudentID, @Amount, @Date, @Method, @Status, @Description);", connection, transaction);
                AddPaymentParameters(cmd, studentId.Value, amount.Value, paymentDate.Value, method, status, description);
                id = Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
            }
            await using (var balanceCommand = new SqlCommand(@"
SELECT CASE WHEN k.KursUcreti - COALESCE((SELECT SUM(o.Tutar) FROM dbo.Odemeler o WHERE o.KursiyerID=k.KursiyerID AND o.OdemeDurumu IN (N'Tahsil edildi', N'Kısmi ödeme')), 0) < 0 THEN 0
            ELSE k.KursUcreti - COALESCE((SELECT SUM(o.Tutar) FROM dbo.Odemeler o WHERE o.KursiyerID=k.KursiyerID AND o.OdemeDurumu IN (N'Tahsil edildi', N'Kısmi ödeme')), 0) END
FROM dbo.Kursiyerler k WHERE k.KursiyerID=@StudentID;", connection, transaction))
            {
                balanceCommand.Parameters.Add("@StudentID", SqlDbType.Int).Value = studentId.Value;
                remainingBalance = Convert.ToDecimal(await balanceCommand.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
            }
        }
        else if (module == "egitim")
        {
            var title = GetField(values, "Başlık");
            var category = NullIfBlank(GetField(values, "Kategori / konu")) ?? NullIfBlank(GetField(values, "Kategori"));
            var type = NullIfBlank(GetField(values, "İçerik türü"));
            var status = NullIfBlank(GetField(values, "Yayın durumu"));
            var summary = NullIfBlank(GetField(values, "Açıklama")) ?? NullIfBlank(GetField(values, "Soru / içerik"));
            var filePath = NullIfBlank(GetField(values, "PDF, video veya görsel dosyası"));
            var missingContentFields = new[]
                {
                    ("Başlık", title), ("Kategori / konu", category), ("İçerik türü", type), ("Yayın durumu", status)
                }
                .Where(field => string.IsNullOrWhiteSpace(field.Item2))
                .Select(field => field.Item1)
                .ToList();
            if (entityId is null && filePath is null) missingContentFields.Add("PDF, video veya görsel dosyası");
            if (missingContentFields.Count > 0)
                return Results.BadRequest(new { error = $"Şu alanlar zorunludur: {string.Join(", ", missingContentFields)}." });
            if (entityId is int existing)
            {
                await using var cmd = new SqlCommand(@"
UPDATE dbo.EgitimIcerikleri
SET Baslik=@Title, Kategori=@Category, IcerikTuru=@Type, Aciklama=@Summary, DosyaYolu=COALESCE(@FilePath,DosyaYolu), YayinDurumu=@Status, GuncellemeTarihi=SYSUTCDATETIME()
WHERE IcerikID=@Id;
SELECT @@ROWCOUNT;", connection, transaction);
                AddContentParameters(cmd, title, category!, type!, summary, filePath, status!);
                cmd.Parameters.Add("@Id", SqlDbType.Int).Value = existing;
                if (Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
                    return Results.NotFound(new { error = "Eğitim içeriği bulunamadı." });
                id = existing;
            }
            else
            {
                await using var cmd = new SqlCommand(@"
INSERT dbo.EgitimIcerikleri(Baslik, Kategori, IcerikTuru, Aciklama, DosyaYolu, YayinDurumu)
OUTPUT INSERTED.IcerikID
VALUES(@Title, @Category, @Type, @Summary, @FilePath, @Status);", connection, transaction);
                AddContentParameters(cmd, title, category!, type!, summary, filePath, status!);
                id = Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
            }
        }
        else
        {
            var recipientType = NullIfBlank(GetField(values, "Alıcı türü"));
            var recipientName = NullIfBlank(GetField(values, "Kursiyer / eğitmen seçimi")) ?? NullIfBlank(GetField(values, "Kursiyer veya eğitmen"));
            var subject = GetField(values, "Konu");
            var body = NullIfBlank(GetField(values, "Mesaj içeriği"));
            var sendType = NullIfBlank(GetField(values, "Gönderim türü"));
            var isGroupSend = sendType is "Tüm kursiyerler" or "Tüm eğitmenler";
            if (isGroupSend)
            {
                recipientType = sendType == "Tüm kursiyerler" ? "Kursiyer" : "Eğitmen";
                recipientName = sendType;
            }
            if (recipientType is null || (recipientName is null && !isGroupSend) || string.IsNullOrWhiteSpace(subject) || body is null || sendType is null)
                return Results.BadRequest(new { error = "Alıcı türü, alıcı, konu, mesaj metni ve gönderim kapsamı zorunludur." });
            if (recipientType is not ("Kursiyer" or "Eğitmen"))
                return Results.BadRequest(new { error = "Geçerli bir alıcı türü seçin." });
            if (sendType is not ("Kişiye özel" or "Tüm kursiyerler" or "Tüm eğitmenler"))
                return Results.BadRequest(new { error = "Geçerli bir gönderim kapsamı seçin." });
            var recipients = new List<(int? Id, string Name)>();
            if (sendType == "Tüm kursiyerler")
            {
                await using var list = new SqlCommand("SELECT KursiyerID, LTRIM(RTRIM(CONCAT(Ad,N' ',Soyad))) FROM dbo.Kursiyerler ORDER BY Ad, Soyad", connection, transaction);
                await using var reader = await list.ExecuteReaderAsync();
                while (await reader.ReadAsync()) recipients.Add((reader.GetInt32(0), reader.GetString(1)));
            }
            else if (sendType == "Tüm eğitmenler")
            {
                await using var list = new SqlCommand("SELECT EgitmenID, AdSoyad FROM dbo.Egitmenler ORDER BY AdSoyad", connection, transaction);
                await using var reader = await list.ExecuteReaderAsync();
                while (await reader.ReadAsync()) recipients.Add((reader.GetInt32(0), reader.GetString(1)));
            }
            else
            {
                var requestedNames = (recipientName ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Distinct(StringComparer.OrdinalIgnoreCase);
                foreach (var name in requestedNames)
                {
                    var recipientId = recipientType == "Eğitmen"
                        ? await LookupIdAsync(connection, transaction, "dbo.Egitmenler", "EgitmenID", "AdSoyad", name)
                        : await LookupStudentIdAsync(connection, transaction, name);
                    if (recipientId is null)
                        return Results.BadRequest(new { error = $"'{name}' alıcısı veritabanında bulunamadı. Kayıtlı kişilerden seçim yapın." });
                    recipients.Add((recipientId, name));
                }
            }
            if (recipients.Count == 0)
                return Results.BadRequest(new { error = "Seçilen gönderim kapsamı için alıcı bulunamadı." });
            savedRecipientCount = recipients.Count;
            if (entityId is int existing)
            {
                if (recipients.Count != 1)
                    return Results.BadRequest(new { error = "Mevcut mesaj düzenlenirken tek alıcı seçin." });
                await using var cmd = new SqlCommand(@"
UPDATE dbo.Mesajlar
SET AliciTuru=@RecipientType, AliciID=@RecipientID, AliciAdi=@RecipientName, Konu=@Subject, MesajIcerigi=@Body, GonderimTuru=@SendType
WHERE MesajID=@Id;
SELECT @@ROWCOUNT;", connection, transaction);
                AddMessageParameters(cmd, recipientType, recipients[0].Id, recipients[0].Name, subject, body, sendType);
                cmd.Parameters.Add("@Id", SqlDbType.Int).Value = existing;
                if (Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture) == 0)
                    return Results.NotFound(new { error = "Mesaj kaydı bulunamadı." });
                id = existing;
            }
            else
            {
                foreach (var recipient in recipients)
                {
                    await using var cmd = new SqlCommand(@"
INSERT dbo.Mesajlar(GonderenTuru, GonderenAdi, AliciTuru, AliciID, AliciAdi, Konu, MesajIcerigi, GonderimTuru)
OUTPUT INSERTED.MesajID
VALUES(N'Yönetici', N'Yönetici', @RecipientType, @RecipientID, @RecipientName, @Subject, @Body, @SendType);", connection, transaction);
                    AddMessageParameters(cmd, recipientType, recipient.Id, recipient.Name, subject, body, sendType);
                    id = Convert.ToInt32(await cmd.ExecuteScalarAsync(), CultureInfo.InvariantCulture);
                }
            }
        }

        var savedTable = module switch
        {
            "araclar" => "dbo.Araclar",
            "takvim" => "dbo.DireksiyonDersleri",
            "finans" => "dbo.Odemeler",
            "egitim" => "dbo.EgitimIcerikleri",
            _ => "dbo.Mesajlar"
        };
        await WriteAuditLogAsync(connection, transaction, module, action, savedTable, id.ToString(CultureInfo.InvariantCulture));
        await transaction.CommitAsync();
        return Results.Ok(new
        {
            id = $"{idPrefix}{id}",
            module,
            recordType = module,
            title = NullIfBlank(input.Title ?? "") ?? GetField(values, "Başlık") ?? module,
            status = NullIfBlank(input.Status ?? "") ?? "Aktif",
            savedTo = savedTable,
            remainingBalance,
            recipientCount = savedRecipientCount
        });
    }
    catch
    {
        await transaction.RollbackAsync();
        throw;
    }
}

static async Task<int?> LookupIdAsync(SqlConnection connection, SqlTransaction transaction, string table, string idColumn, string nameColumn, string name)
{
    var permitted = (table, idColumn, nameColumn) switch
    {
        ("dbo.Egitmenler", "EgitmenID", "AdSoyad") => true,
        ("dbo.Araclar", "AracID", "Plaka") => true,
        _ => false
    };
    if (!permitted) return null;
    await using var command = new SqlCommand($"SELECT {idColumn} FROM {table} WHERE {nameColumn}=@Name", connection, transaction);
    command.Parameters.Add("@Name", SqlDbType.NVarChar, 240).Value = name.Trim();
    var value = await command.ExecuteScalarAsync();
    return value is null or DBNull ? null : Convert.ToInt32(value, CultureInfo.InvariantCulture);
}

static async Task<int?> LookupStudentIdAsync(SqlConnection connection, SqlTransaction transaction, string name)
{
    await using var command = new SqlCommand(
        "SELECT TOP(1) KursiyerID FROM dbo.Kursiyerler WHERE LTRIM(RTRIM(CONCAT(Ad, N' ', Soyad)))=@Name ORDER BY KursiyerID",
        connection, transaction);
    command.Parameters.Add("@Name", SqlDbType.NVarChar, 250).Value = name.Trim();
    var value = await command.ExecuteScalarAsync();
    return value is null or DBNull ? null : Convert.ToInt32(value, CultureInfo.InvariantCulture);
}

static void AddVehicleParameters(SqlCommand cmd, List<(string Label, string Value)> values, string plate, string brand, string model, int? year, string status, int? instructorId)
{
    cmd.Parameters.Add("@Plate", SqlDbType.NVarChar, 40).Value = Limit(plate.Trim(), 40);
    cmd.Parameters.Add("@Brand", SqlDbType.NVarChar, 120).Value = Limit(brand.Trim(), 120);
    cmd.Parameters.Add("@Model", SqlDbType.NVarChar, 120).Value = Limit(model.Trim(), 120);
    cmd.Parameters.Add("@Year", SqlDbType.Int).Value = (object?)year ?? DBNull.Value;
    cmd.Parameters.Add("@Status", SqlDbType.NVarChar, 60).Value = Limit(status, 60);
    cmd.Parameters.Add("@Insurance", SqlDbType.Date).Value = (object?)ParseDate(GetField(values, "Sigorta bitiş tarihi")) ?? DBNull.Value;
    cmd.Parameters.Add("@Inspection", SqlDbType.Date).Value = (object?)ParseDate(GetField(values, "Muayene tarihi")) ?? DBNull.Value;
    cmd.Parameters.Add("@LastMaintenance", SqlDbType.Date).Value = (object?)ParseDate(GetField(values, "Son bakım tarihi")) ?? DBNull.Value;
    cmd.Parameters.Add("@NextMaintenance", SqlDbType.Date).Value = (object?)ParseDate(GetField(values, "Sonraki bakım tarihi")) ?? DBNull.Value;
    cmd.Parameters.Add("@InstructorID", SqlDbType.Int).Value = (object?)instructorId ?? DBNull.Value;
}

static void AddLessonParameters(SqlCommand cmd, List<(string Label, string Value)> values, int studentId, int instructorId, int? vehicleId, DateTime date, TimeSpan start, TimeSpan end, string status)
{
    cmd.Parameters.Add("@StudentID", SqlDbType.Int).Value = studentId;
    cmd.Parameters.Add("@InstructorID", SqlDbType.Int).Value = instructorId;
    cmd.Parameters.Add("@VehicleID", SqlDbType.Int).Value = (object?)vehicleId ?? DBNull.Value;
    cmd.Parameters.Add("@Date", SqlDbType.Date).Value = date;
    cmd.Parameters.Add("@StartTime", SqlDbType.Time).Value = start;
    cmd.Parameters.Add("@EndTime", SqlDbType.Time).Value = end;
    cmd.Parameters.Add("@Status", SqlDbType.NVarChar, 60).Value = Limit(status, 60);
    cmd.Parameters.Add("@Description", SqlDbType.NVarChar, 1000).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Açıklama")), 1000) ?? DBNull.Value;
    cmd.Parameters.Add("@Topic", SqlDbType.NVarChar, 300).Value = Limit(NullIfBlank(GetField(values, "Ders konusu")) ?? "Direksiyon dersi", 300);
}

static void AddPaymentParameters(SqlCommand cmd, int studentId, decimal amount, DateTime date, string method, string status, string? description)
{
    cmd.Parameters.Add("@StudentID", SqlDbType.Int).Value = studentId;
    var money = cmd.Parameters.Add("@Amount", SqlDbType.Decimal);
    money.Precision = 10;
    money.Scale = 2;
    money.Value = amount;
    cmd.Parameters.Add("@Date", SqlDbType.Date).Value = date;
    cmd.Parameters.Add("@Method", SqlDbType.NVarChar, 80).Value = Limit(method, 80);
    cmd.Parameters.Add("@Status", SqlDbType.NVarChar, 60).Value = Limit(status, 60);
    cmd.Parameters.Add("@Description", SqlDbType.NVarChar, 600).Value = (object?)LimitOrNull(description, 600) ?? DBNull.Value;
}

static void AddContentParameters(SqlCommand cmd, string title, string category, string type, string? summary, string? filePath, string status)
{
    cmd.Parameters.Add("@Title", SqlDbType.NVarChar, 400).Value = Limit(title, 400);
    cmd.Parameters.Add("@Category", SqlDbType.NVarChar, 160).Value = Limit(category, 160);
    cmd.Parameters.Add("@Type", SqlDbType.NVarChar, 80).Value = Limit(type, 80);
    cmd.Parameters.Add("@Summary", SqlDbType.NVarChar, 1000).Value = (object?)LimitOrNull(summary, 1000) ?? DBNull.Value;
    cmd.Parameters.Add("@FilePath", SqlDbType.NVarChar, 600).Value = (object?)LimitOrNull(filePath, 600) ?? DBNull.Value;
    cmd.Parameters.Add("@Status", SqlDbType.NVarChar, 60).Value = Limit(status, 60);
}

static void AddMessageParameters(SqlCommand cmd, string recipientType, int? recipientId, string recipientName, string subject, string body, string sendType)
{
    cmd.Parameters.Add("@RecipientType", SqlDbType.NVarChar, 40).Value = Limit(recipientType, 40);
    cmd.Parameters.Add("@RecipientID", SqlDbType.Int).Value = (object?)recipientId ?? DBNull.Value;
    cmd.Parameters.Add("@RecipientName", SqlDbType.NVarChar, 240).Value = Limit(recipientName, 240);
    cmd.Parameters.Add("@Subject", SqlDbType.NVarChar, 400).Value = Limit(subject, 400);
    cmd.Parameters.Add("@Body", SqlDbType.NVarChar, -1).Value = body;
    cmd.Parameters.Add("@SendType", SqlDbType.NVarChar, 80).Value = Limit(sendType, 80);
}

static object Field(string label, string? value) => new { label, value = value ?? "" };

static string NullableText(SqlDataReader reader, int ordinal) => reader.IsDBNull(ordinal) ? "" : reader.GetString(ordinal);

static string NullableDate(SqlDataReader reader, int ordinal) => reader.IsDBNull(ordinal)
    ? ""
    : reader.GetDateTime(ordinal).ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

static List<(string Label, string Value)> ReadFormValues(JsonElement payload)
{
    var result = new List<(string Label, string Value)>();
    if (!payload.TryGetProperty("values", out var values) || values.ValueKind != JsonValueKind.Array) return result;
    foreach (var item in values.EnumerateArray())
    {
        var label = item.TryGetProperty("label", out var labelElement) ? labelElement.GetString() ?? "" : "";
        var value = item.TryGetProperty("value", out var valueElement) ? valueElement.ToString() : "";
        result.Add((label, value.Trim()));
    }
    return result;
}

static string GetField(IEnumerable<(string Label, string Value)> values, string label) =>
    values.FirstOrDefault(item => item.Label.Equals(label, StringComparison.OrdinalIgnoreCase)).Value ?? "";

static string? NullIfBlank(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

static DateTime? ParseDate(string value) => DateTime.TryParseExact(value.Trim(), "yyyy-MM-dd",
    CultureInfo.InvariantCulture, DateTimeStyles.None, out var result) ? result.Date : null;

static TimeSpan? ParseTime(string value) => TimeSpan.TryParseExact(value.Trim(), [@"h\:mm", @"hh\:mm"],
    CultureInfo.InvariantCulture, out var result) ? result : null;

static decimal? ParseMoney(string value)
{
    if (string.IsNullOrWhiteSpace(value)) return null;
    if (decimal.TryParse(value.Trim(), NumberStyles.Number, CultureInfo.GetCultureInfo("tr-TR"), out var turkish)) return turkish;
    if (decimal.TryParse(value.Trim(), NumberStyles.Number, CultureInfo.InvariantCulture, out var invariant)) return invariant;
    return null;
}

static int? ParseEntityId(string? value, string prefix) =>
    value?.StartsWith(prefix, StringComparison.OrdinalIgnoreCase) == true
    && int.TryParse(value[prefix.Length..], NumberStyles.None, CultureInfo.InvariantCulture, out var id) ? id : null;

static void AddStudentParameters(SqlCommand command, List<(string Label, string Value)> values, string firstName,
    string lastName, string? nationalId, DateTime? birthDate, DateTime registrationDate, decimal courseFee,
    string licenseClass, int? instructorId)
{
    command.Parameters.Add("@Ad", SqlDbType.NVarChar, 120).Value = Limit(firstName.Trim(), 120);
    command.Parameters.Add("@Soyad", SqlDbType.NVarChar, 120).Value = Limit(lastName.Trim(), 120);
    command.Parameters.Add("@TCKimlikNo", SqlDbType.NVarChar, 40).Value = (object?)LimitOrNull(nationalId, 40) ?? DBNull.Value;
    command.Parameters.Add("@DogumTarihi", SqlDbType.Date).Value = (object?)birthDate ?? DBNull.Value;
    command.Parameters.Add("@Telefon", SqlDbType.NVarChar, 60).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Telefon")), 60) ?? DBNull.Value;
    command.Parameters.Add("@Eposta", SqlDbType.NVarChar, 300).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "E-posta")), 300) ?? DBNull.Value;
    command.Parameters.Add("@Adres", SqlDbType.NVarChar, 600).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Adres")), 600) ?? DBNull.Value;
    command.Parameters.Add("@EhliyetSinifi", SqlDbType.NVarChar, 20).Value = Limit(licenseClass, 20);
    command.Parameters.Add("@KayitTarihi", SqlDbType.Date).Value = registrationDate;
    command.Parameters.Add("@KursUcreti", SqlDbType.Decimal).Value = courseFee;
    command.Parameters["@KursUcreti"].Precision = 10;
    command.Parameters["@KursUcreti"].Scale = 2;
    command.Parameters.Add("@EgitmenID", SqlDbType.Int).Value = (object?)instructorId ?? DBNull.Value;
    command.Parameters.Add("@EgitimDurumu", SqlDbType.NVarChar, 80).Value = Limit(NullIfBlank(GetField(values, "Eğitim durumu")) ?? "Yeni kayıt", 80);
    command.Parameters.Add("@Aciklama", SqlDbType.NVarChar, 1000).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Açıklama")), 1000) ?? DBNull.Value;
}

static void AddInstructorParameters(SqlCommand command, List<(string Label, string Value)> values, string fullName, string schedule)
{
    command.Parameters.Add("@AdSoyad", SqlDbType.NVarChar, 240).Value = Limit(fullName, 240);
    command.Parameters.Add("@Telefon", SqlDbType.NVarChar, 60).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Telefon")), 60) ?? DBNull.Value;
    command.Parameters.Add("@Eposta", SqlDbType.NVarChar, 300).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "E-posta")), 300) ?? DBNull.Value;
    command.Parameters.Add("@Adres", SqlDbType.NVarChar, 600).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Adres")), 600) ?? DBNull.Value;
    command.Parameters.Add("@MeslekiBilgiler", SqlDbType.NVarChar, 1000).Value = (object?)LimitOrNull(NullIfBlank(GetField(values, "Mesleki bilgiler")), 1000) ?? DBNull.Value;
    command.Parameters.Add("@Yetkinlik", SqlDbType.NVarChar, 200).Value = Limit(NullIfBlank(GetField(values, "Ehliyet sınıfı / yetkinlik")) ?? "B · Manuel", 200);
    command.Parameters.Add("@IseBaslamaTarihi", SqlDbType.Date).Value = (object?)ParseDate(GetField(values, "İşe başlama tarihi")) ?? DBNull.Value;
    command.Parameters.Add("@Durum", SqlDbType.NVarChar, 60).Value = Limit(NullIfBlank(GetField(values, "Çalışma durumu")) ?? "Görevde", 60);
    command.Parameters.Add("@CalismaSaatleri", SqlDbType.NVarChar, 80).Value = schedule;
}

static string? BuildInstructorSchedule(List<(string Label, string Value)> values)
{
    string[] allowedDays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
    var selectedDays = GetField(values, "Çalışma günleri").Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
    var days = allowedDays.Where(day => selectedDays.Contains(day, StringComparer.OrdinalIgnoreCase)).ToArray();
    var start = ParseTime(GetField(values, "Başlangıç saati"));
    var end = ParseTime(GetField(values, "Bitiş saati"));
    if (days.Length == 0 || start is null || end is null || start.Value >= TimeSpan.FromDays(1)
        || end.Value >= TimeSpan.FromDays(1) || end.Value <= start.Value) return null;
    return $"{string.Join(",", days)}|{start.Value.ToString(@"hh\:mm", CultureInfo.InvariantCulture)}|{end.Value.ToString(@"hh\:mm", CultureInfo.InvariantCulture)}";
}

static (string Days, string Start, string End) ParseInstructorSchedule(string value)
{
    var parts = value.Split('|', StringSplitOptions.TrimEntries);
    if (parts.Length == 3) return (parts[0], parts[1], parts[2]);
    var legacy = value.Replace('–', '-').Split('-', StringSplitOptions.TrimEntries);
    if (legacy.Length == 2 && ParseTime(legacy[0]) is not null && ParseTime(legacy[1]) is not null)
        return ("Pzt,Sal,Çar,Per,Cum", legacy[0], legacy[1]);
    return ("", "", "");
}

static string Limit(string value, int length) => value.Length <= length ? value : value[..length];
static string? LimitOrNull(string? value, int length) => value is null ? null : Limit(value, length);

static string ContentType(string file) => Path.GetExtension(file).ToLowerInvariant() switch
{
    ".html" => "text/html; charset=utf-8",
    ".js" => "text/javascript; charset=utf-8",
    ".css" => "text/css; charset=utf-8",
    _ => "application/octet-stream"
};

record RecordInput(string? Module, string? RecordType, string? Title, JsonElement Payload, string? Status, string? Id, string? FormTitle = null);
record RecordDto(string Id, string Module, string RecordType, string Title, JsonElement Payload, string Status, DateTime CreatedAt, DateTime UpdatedAt);
