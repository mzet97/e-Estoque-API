using e_Estoque_API.Application.Companies.Commands;
using e_Estoque_API.Application.Companies.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using Microsoft.Extensions.DependencyInjection;
using Moq;

namespace e_Estoque_API.UnitTest.Companies.Commands.Handlers;

public class CreateCompanyCommandHandlerTest : BaseTest
{
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly CreateCompanyCommandHandler _handler;

    public CreateCompanyCommandHandlerTest()
    {
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new CreateCompanyCommandHandler(_companyRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task CreateCompanyCommandHandlerSuccess()
    {
        // Arrange
        var command = new CreateCompanyCommand
        {
            Name = "Valid Company Name",
            DocId = "12345678901234",
            Email = "company@example.com",
            Description = "Valid Company Description",
            PhoneNumber = "11999999999",
            CompanyAddress = new CompanyAddress(
                "Test Street",
                "123",
                "Complement",
                "Neighborhood",
                "District",
                "Test City",
                "Brazil",
                "12345678",
                "Latitude",
                "Longitude"
            )
         };

        _companyRepositoryMock.Setup(x => x.AddAsync(It.IsAny<Company>()))
            .Returns(Task.CompletedTask);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.NotEqual(Guid.Empty, result);
        _companyRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Company>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task CreateCompanyCommandHandlerValidationFailure()
    {
        // Arrange
        var command = new CreateCompanyCommand
        {
            Name = "", // Invalid name
            DocId = "",
            Email = "invalid-email",
            Description = "",
            PhoneNumber = "",
            CompanyAddress = new CompanyAddress(
                "", // Invalid street
                "",
                "",
                "",
                "",
                "",
                "",
                "",
                "",
                ""
            )
        };

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
    }
}