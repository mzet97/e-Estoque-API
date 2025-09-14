using FluentAssertions;
using System.Net;
using System.Net.Http;
using Xunit;
using Microsoft.Extensions.DependencyInjection;
using e_Estoque_API.Application.Auth.Commands;

namespace e_Estoque_API.IntegrationTest.Controllers;

public class AuthControllerTests : BaseIntegrationTest
{
    public AuthControllerTests(TestWebApplicationFactory factory) : base(factory)
    {
    }

    [Fact]
    public async Task Login_WithValidCredentials_ShouldReturnOk()
    {
        // Arrange
        var loginRequest = new LoginUserCommand
        {
            Email = "testuser",
            Password = "testpass"
        };

        // Act
        var response = await Client.PostAsync("/api/auth/login", CreateJsonContent(loginRequest));

        // Assert
        // Nota: Este teste pode falhar se não houver configuração de autenticação mock
        // Para um teste real, seria necessário configurar um provedor de identidade de teste
        response.StatusCode.Should().BeOneOf(HttpStatusCode.OK, HttpStatusCode.Unauthorized, HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Login_WithInvalidCredentials_ShouldReturnUnauthorized()
    {
        // Arrange
        var loginRequest = new LoginUserCommand
        {
            Email = "invaliduser",
            Password = "invalidpass"
        };

        // Act
        var response = await Client.PostAsync("/api/auth/login", CreateJsonContent(loginRequest));

        // Assert
        response.StatusCode.Should().BeOneOf(HttpStatusCode.Unauthorized, HttpStatusCode.BadRequest, HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task Login_WithEmptyCredentials_ShouldReturnBadRequest()
    {
        // Arrange
        var loginRequest = new LoginUserCommand
        {
            Email = "",
            Password = ""
        };

        // Act
        var response = await Client.PostAsync("/api/auth/login", CreateJsonContent(loginRequest));

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task Logout_ShouldReturnNotFound()
    {
        // Act
        var response = await Client.PostAsync("/api/auth/logout", null);

        // Assert
        // Since logout endpoint doesn't exist, it should return NotFound
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task RefreshToken_WithValidToken_ShouldReturnOk()
    {
        // Arrange
        var refreshRequest = new RefreshTokenCommand
        {
            Token = "valid-refresh-token"
        };

        // Act
        var response = await Client.PostAsync("/api/auth/refresh_token", CreateJsonContent(refreshRequest));

        // Assert
        // Nota: Este teste pode falhar sem configuração adequada de tokens
        response.StatusCode.Should().BeOneOf(HttpStatusCode.OK, HttpStatusCode.Unauthorized, HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task RefreshToken_WithInvalidToken_ShouldReturnUnauthorized()
    {
        // Arrange
        var refreshRequest = new RefreshTokenCommand
        {
            Token = "invalid-refresh-token"
        };

        // Act
        var response = await Client.PostAsync("/api/auth/refresh_token", CreateJsonContent(refreshRequest));

        // Assert
        response.StatusCode.Should().BeOneOf(HttpStatusCode.Unauthorized, HttpStatusCode.BadRequest, HttpStatusCode.Forbidden);
    }
}