using e_Estoque_API.Application.Companies.Commands;
using e_Estoque_API.Application.Companies.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using MediatR;
using Moq;

namespace e_Estoque_API.UnitTest.Companies.Commands.Handlers;

public class DeleteCompanyCommandHandlerTest : BaseTest
{
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly DeleteCompanyCommandHandler _handler;

    public DeleteCompanyCommandHandlerTest()
    {
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new DeleteCompanyCommandHandler(_companyRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task DeleteCompanyCommandHandlerSuccess()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var existingCompany = Company.Create(
            "Company Name",
            "12345678901234",
            "company@example.com",
            "Company Description",
            "11999999999",
            new CompanyAddress(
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
        );

        var command = new DeleteCompanyCommand(companyId);

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(existingCompany);

        _companyRepositoryMock.Setup(x => x.RemoveAsync(existingCompany.Id))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.Equal(Unit.Value, result);
        _companyRepositoryMock.Verify(x => x.GetByIdAsync(companyId), Times.Once);
        _companyRepositoryMock.Verify(x => x.RemoveAsync(existingCompany.Id), Times.Once);
    }

    [Fact]
    public async Task DeleteCompanyCommandHandlerCompanyNotFound()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var command = new DeleteCompanyCommand(companyId);

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync((Company)null);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _companyRepositoryMock.Verify(x => x.GetByIdAsync(companyId), Times.Once);
        _companyRepositoryMock.Verify(x => x.RemoveAsync(It.IsAny<Guid>()), Times.Never);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }
}