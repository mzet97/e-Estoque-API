using e_Estoque_API.Application.Taxes.Commands;
using e_Estoque_API.Application.Taxes.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Taxes.Commands.Handlers;

public class CreateTaxCommandHandlerTest : BaseTest
{
    private readonly Mock<ITaxRepository> _taxRepositoryMock;
    private readonly Mock<ICategoryRepository> _categoryRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly CreateTaxCommandHandler _handler;

    public CreateTaxCommandHandlerTest()
    {
        _taxRepositoryMock = new Mock<ITaxRepository>();
        _categoryRepositoryMock = new Mock<ICategoryRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new CreateTaxCommandHandler(
            _taxRepositoryMock.Object,
            _messageBusMock.Object,
            _categoryRepositoryMock.Object);
    }

    [Fact]
    public async Task CreateTaxCommandHandlerSuccess()
    {
        // Arrange
        var categoryId = Guid.NewGuid();
        var category = Category.Create("Test Category", "Test Description", "TEST");

        var command = new CreateTaxCommand
        {
            Name = "Test Tax",
            Description = "Test Tax Description",
            Percentage = 10.5m,
            IdCategory = categoryId
        };

        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync(category);
        
        _taxRepositoryMock.Setup(x => x.AddAsync(It.IsAny<Tax>()))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.IsType<Guid>(result);
        _taxRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Tax>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task CreateTaxCommandHandlerCategoryNotFound()
    {
        // Arrange
        var categoryId = Guid.NewGuid();
        var command = new CreateTaxCommand
        {
            Name = "Test Tax",
            Description = "Test Tax Description",
            Percentage = 10.5m,
            IdCategory = categoryId
        };

        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync((Category?)null);

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
        _taxRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Tax>()), Times.Never);
    }

    [Fact]
    public async Task CreateTaxCommandHandlerValidationFailure()
    {
        // Arrange
        var categoryId = Guid.NewGuid();
        var command = new CreateTaxCommand
        {
            Name = "", // Invalid name
            Description = "Test Tax Description",
            Percentage = 10.5m,
            IdCategory = categoryId
        };

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
        _taxRepositoryMock.Verify(x => x.AddAsync(It.IsAny<Tax>()), Times.Never);
        _categoryRepositoryMock.Verify(x => x.GetByIdAsync(It.IsAny<Guid>()), Times.Never);
    }
}