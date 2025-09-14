using e_Estoque_API.Application.Auth.Commands;
using e_Estoque_API.Application.Auth.Commands.Handlers;
using e_Estoque_API.Application.Auth.ViewModels;
using e_Estoque_API.Application.Common.Behaviours;
using e_Estoque_API.Core.Models;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using Moq.Protected;
using System.Net;
using System.Text;
using System.Text.Json;

namespace e_Estoque_API.UnitTest.Auth.Commands.Handlers;

public class SystemLoginCommandHandlerTest : BaseTest
{
    private readonly Mock<IHttpClientFactory> _httpClientFactoryMock;
    private readonly Mock<HttpMessageHandler> _httpMessageHandlerMock;
    private readonly HttpClient _httpClient;
    private readonly SystemLoginCommandHandlers _handler;

    public SystemLoginCommandHandlerTest()
    {
        _httpClientFactoryMock = new Mock<IHttpClientFactory>();
        _httpMessageHandlerMock = new Mock<HttpMessageHandler>();
        
        _httpClient = new HttpClient(_httpMessageHandlerMock.Object)
        {
            BaseAddress = new Uri("https://test.com")
        };
        
        _httpClientFactoryMock.Setup(x => x.CreateClient(It.IsAny<string>())).Returns(_httpClient);
        
        var keycloak = new Core.Models.Keycloak
        {
            AuthServerUrl = "https://test.com/auth/",
            Realm = "test-realm",
            Resource = "test-client",
            Credentials = new Credentials { Secret = "test-secret" }
        };
        
        _handler = new SystemLoginCommandHandlers(_httpClientFactoryMock.Object, keycloak);
    }

    [Fact]
    public async Task SystemLoginCommandHandlerSuccess()
    {
        // Arrange
        var command = new SystemLoginCommand();

        var tokenResponse = new TokenViewModel
        {
            AccessToken = "system-access-token",
            RefreshToken = "system-refresh-token"
        };

        var jsonResponse = JsonSerializer.Serialize(tokenResponse, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.SnakeCaseLower
        });

        var httpResponseMessage = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(jsonResponse, Encoding.UTF8, "application/json")
        };

        _httpMessageHandlerMock.Protected()
            .Setup<Task<HttpResponseMessage>>("SendAsync", ItExpr.IsAny<HttpRequestMessage>(), ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponseMessage);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.Equal("system-access-token", result.AccessToken);
        Assert.Equal("system-refresh-token", result.RefreshToken);
    }

    [Fact]
    public async Task SystemLoginCommandHandlerFailure_InvalidResponse()
    {
        // Arrange
        var command = new SystemLoginCommand();

        var jsonResponse = "null";

        var httpResponseMessage = new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(jsonResponse, Encoding.UTF8, "application/json")
        };

        _httpMessageHandlerMock.Protected()
            .Setup<Task<HttpResponseMessage>>("SendAsync", ItExpr.IsAny<HttpRequestMessage>(), ItExpr.IsAny<CancellationToken>())
            .ReturnsAsync(httpResponseMessage);

        // Act & Assert
        await Assert.ThrowsAsync<ForbiddenAccessException>(() => _handler.Handle(command, CancellationToken.None));
    }
}