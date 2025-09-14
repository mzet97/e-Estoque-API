using e_Estoque_API.Application.Companies.Queries;
using e_Estoque_API.Application.Companies.Queries.Handlers;
using e_Estoque_API.Application.Companies.ViewModels;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Models;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using e_Estoque_API.Domain.ValueObjects;
using Moq;

namespace e_Estoque_API.UnitTest.Companies.Queries.Handlers;

public class GetByIdCompanyQueryHandlerTest : BaseTest
{
    private readonly Mock<ICompanyRepository> _companyRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly GetByIdCompanyQueryHandler _handler;

    public GetByIdCompanyQueryHandlerTest()
    {
        _companyRepositoryMock = new Mock<ICompanyRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new GetByIdCompanyQueryHandler(_companyRepositoryMock.Object, _messageBusMock.Object);
    }

    [Fact]
    public async Task GetByIdCompanyQueryHandlerSuccess()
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

        var query = new GetByIdCompanyQuery(companyId);

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync(existingCompany);

        // Act
        var result = await _handler.Handle(query, CancellationToken.None);

        // Assert
        Assert.NotNull(result);
        Assert.True(result.Success);
        Assert.NotNull(result.Data);
        Assert.Equal(existingCompany.Name, result.Data.Name);
        Assert.Equal(existingCompany.DocId, result.Data.DocId);
        Assert.Equal(existingCompany.Email, result.Data.Email);
        _companyRepositoryMock.Verify(x => x.GetByIdAsync(companyId), Times.Once);
    }

    [Fact]
    public async Task GetByIdCompanyQueryHandlerCompanyNotFound()
    {
        // Arrange
        var companyId = Guid.NewGuid();
        var query = new GetByIdCompanyQuery(companyId);

        _companyRepositoryMock.Setup(x => x.GetByIdAsync(companyId))
            .ReturnsAsync((Company)null);

        _messageBusMock.Setup(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()))
            .Verifiable();

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(query, CancellationToken.None));
        _companyRepositoryMock.Verify(x => x.GetByIdAsync(companyId), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.Once);
    }
}