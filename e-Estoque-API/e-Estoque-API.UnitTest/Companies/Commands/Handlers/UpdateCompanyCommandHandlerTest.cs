using e_Estoque_API.Application.Companies.Commands;
using e_Estoque_API.Application.Companies.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using Moq;

namespace e_Estoque_API.UnitTest.Companies.Commands.Handlers;

public class UpdateCompanyCommandHandlerTest : BaseTest
{
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly UpdateCompanyCommandHandler _handler;

    public UpdateCompanyCommandHandlerTest()
    {
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new UpdateCompanyCommandHandler(_companyRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task UpdateCompanyCommandHandlerSuccess()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var existingCompany = Company.Create(
            "Old Company Name",
            "12345678901234",
            "old@example.com",
            "Old Description",
            "11888888888",
            new CompanyAddress(
                "Old Street",
                "100",
                "Old Complement",
                "Old Neighborhood",
                "Old District",
                "Old City",
                "Brazil",
                "12345678",
                "OldLatitude",
                "OldLongitude"
            )
        );

        var command = new UpdateCompanyCommand
        {
            Id = companyId,
            Name = "Updated Company Name",
            DocId = "98765432109876",
            Email = "updated@example.com",
            Description = "Updated Description",
            PhoneNumber = "11999999999",
            CompanyAddress = new CompanyAddress(
                "Updated Street",
                "200",
                "Updated Complement",
                "Updated Neighborhood",
                "Updated District",
                "Updated City",
                "Brazil",
                "87654321",
                "UpdatedLatitude",
                "UpdatedLongitude"
            )
        };

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(existingCompany);

        _companyRepositoryMock.Setup(x => x.UpdateAsync(It.IsAny<Company>()))
            .Returns(Task.CompletedTask);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.Equal(existingCompany.Id, result);
        _companyRepositoryMock.Verify(x => x.GetByIdAsync(companyId), Times.Once);
        _companyRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Company>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task UpdateCompanyCommandHandlerCompanyNotFound()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var command = new UpdateCompanyCommand
        {
            Id = companyId,
            Name = "Updated Company Name",
            DocId = "98765432109876",
            Email = "updated@example.com",
            Description = "Updated Description",
            PhoneNumber = "11999999999",
            CompanyAddress = new CompanyAddress(
                "Updated Street",
                "200",
                "Updated Complement",
                "Updated Neighborhood",
                "Updated District",
                "Updated City",
                "Brazil",
                "87654321",
                "UpdatedLatitude",
                "UpdatedLongitude"
            )
        };

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync((Company)null);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _companyRepositoryMock.Verify(x => x.GetByIdAsync(companyId), Times.Once);
        _companyRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Company>()), Times.Never);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }

    [Fact]
    public async Task UpdateCompanyCommandHandlerValidationFailure()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var existingCompany = Company.Create(
            "Old Company Name",
            "12345678901234",
            "old@example.com",
            "Old Description",
            "11888888888",
            new CompanyAddress(
                "Old Street",
                "100",
                "Old Complement",
                "Old Neighborhood",
                "Old District",
                "Old City",
                "Brazil",
                "12345678",
                "OldLatitude",
                "OldLongitude"
            )
        );

        var command = new UpdateCompanyCommand
        {
            Id = companyId,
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

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(existingCompany);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
        _companyRepositoryMock.Verify(x => x.GetByIdAsync(companyId), Times.Once);
        _companyRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Company>()), Times.Never);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }
}