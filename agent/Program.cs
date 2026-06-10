using Microsoft.Agents.AI;
using Microsoft.Agents.AI.Hosting.AGUI.AspNetCore;
using Microsoft.Extensions.AI;
using OpenAI;
using System.ClientModel;

WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

builder.Services.AddAGUI();

WebApplication app = builder.Build();

// Create the agent factory and map the AG-UI agent endpoint
var agentFactory = new DemoAgentFactory(builder.Configuration);

app.MapGet("/health", () => Results.Ok(new { status = "ok" }));
app.MapAGUI("/", agentFactory.CreateAgent());

await app.RunAsync();

// =================
// Agent Factory
// =================
public class DemoAgentFactory
{
    private readonly IConfiguration _configuration;
    private readonly OpenAIClient _openAiClient;

    public DemoAgentFactory(IConfiguration configuration)
    {
        _configuration = configuration;

        var openAiApiKey = _configuration["OPENAI_API_KEY"]
            ?? _configuration["OpenAIApiKey"]
            ?? _configuration["OpenAI:ApiKey"]
            ?? throw new InvalidOperationException(
                "OPENAI_API_KEY not found in configuration. " +
                "Please set it in your environment or using: dotnet user-secrets set OpenAIApiKey \"<your-api-key>\"");

        var clientOptions = new OpenAIClientOptions();
        var openAiBaseUrl = _configuration["OPENAI_BASE_URL"]
            ?? _configuration["OpenAIBaseUrl"]
            ?? _configuration["OpenAI:BaseUrl"];

        if (!string.IsNullOrWhiteSpace(openAiBaseUrl))
        {
            clientOptions.Endpoint = new Uri(openAiBaseUrl);
        }

        _openAiClient = new(new ApiKeyCredential(openAiApiKey), clientOptions);
    }

    public AIAgent CreateAgent()
    {
        var chatClient = _openAiClient.GetChatClient("gpt-5.4").AsIChatClient();

        return new ChatClientAgent(
            chatClient,
            name: "DemoAgent",
            description: @"A helpful assistant. Be friendly, personable, and chat about anything.",
            tools: []);
    }
}

public partial class Program { }
