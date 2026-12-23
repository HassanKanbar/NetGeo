using System.Net;

var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    WebRootPath = "frontend"
});
builder.Services.AddHttpClient();
var app = builder.Build();

app.UseDefaultFiles();
app.UseStaticFiles();
app.MapGet("/api/geo", async (string? ip, IHttpClientFactory clients) =>
{
    if (!IPAddress.TryParse(ip, out var address))
    {
        return Results.BadRequest(new { error = "Enter a valid IP address." });
    }

    var client = clients.CreateClient();
    var lookupUrl = $"https://ipwho.is/{Uri.EscapeDataString(address.ToString())}";

    try
    {
        var location = await client.GetFromJsonAsync<System.Text.Json.JsonElement>(lookupUrl);

        if (!location.GetProperty("success").GetBoolean())
        {
            return Results.NotFound(new { error = "No location found for this IP address." });
        }

        return Results.Ok(location);
    }
    catch (HttpRequestException)
    {
        return Results.Json(
            new { error = "The location service is unavailable. Try again later." },
            statusCode: 502);
    }
});
app.MapGet("/health", () =>
Results.Ok(new { status = "Healthy" }));
app.Run();