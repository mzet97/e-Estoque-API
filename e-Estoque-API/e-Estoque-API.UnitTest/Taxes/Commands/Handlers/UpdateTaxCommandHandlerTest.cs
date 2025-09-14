using e_Estoque_API.Application.Taxes.Commands;
using e_Estoque_API.Application.Taxes.Commands.Handlers;
using e_Estoque_API.Core.Entities;
using e_Estoque_API.Core.Exceptions;
using e_Estoque_API.Core.Repositories;
using e_Estoque_API.Infrastructure.MessageBus;
using Moq;
using Xunit;

namespace e_Estoque_API.UnitTest.Taxes.Commands.Handlers;

public class UpdateTaxCommandHandlerTest : BaseTest
{
    private readonly Mock<ITaxRepository> _taxRepositoryMock;
    private readonly Mock<ICategoryRepository> _categoryRepositoryMock;
    private readonly Mock<IMessageBusClient> _messageBusMock;
    private readonly UpdateTaxCommandHandler _handler;

    public UpdateTaxCommandHandlerTest()
    {
        _taxRepositoryMock = new Mock<ITaxRepository>();
        _categoryRepositoryMock = new Mock<ICategoryRepository>();
        _messageBusMock = new Mock<IMessageBusClient>();
        _handler = new UpdateTaxCommandHandler(
            _taxRepositoryMock.Object,
            _messageBusMock.Object,
            _categoryRepositoryMock.Object);
    }

    [Fact]
    public async Task UpdateTaxCommandHandlerSuccess()
    {
        // Arrange
        var taxId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        
        var existingTax = Tax.Create("Old Tax", "Old Description", 5.0m, categoryId);
        var category = Category.Create("Test Category", "Test Description", "TEST");

        var command = new UpdateTaxCommand
        {
            Id = taxId,
            Name = "Updated Tax",
            Description = "Updated Tax Description",
            Percentage = 15.5m,
            IdCategory = categoryId
        };

        _taxRepositoryMock.Setup(x => x.GetByIdAsync(taxId))
            .ReturnsAsync(existingTax);
        
        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync(category);
        
        _taxRepositoryMock.Setup(x => x.UpdateAsync(It.IsAny<Tax>()))
            .Returns(Task.CompletedTask);

        // Act
        var result = await _handler.Handle(command, CancellationToken.None);

        // Assert
        Assert.IsType<Guid>(result);
        _taxRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Tax>()), Times.Once);
        _messageBusMock.Verify(x => x.Publish(It.IsAny<object>(), It.IsAny<string>(), It.IsAny<string>()), Times.AtLeastOnce);
    }

    [Fact]
    public async Task UpdateTaxCommandHandlerTaxNotFound()
    {
        // Arrange
        var taxId = Guid.NewGuid();
        var command = new UpdateTaxCommand
        {
            Id = taxId,
            Name = "Updated Tax",
            Description = "Updated Tax Description",
            Percentage = 15.5m,
            IdCategory = Guid.NewGuid()
        };

        _taxRepositoryMock.Setup(x => x.GetByIdAsync(taxId))
            .ReturnsAsync((Tax?)null);

        // Act & Assert
        await Assert.ThrowsAsync<NotFoundException>(() => _handler.Handle(command, CancellationToken.None));
        _taxRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Tax>()), Times.Never);
    }

    [Fact]
    public async Task UpdateTaxCommandHandlerCategoryNotFound()
    {
        // Arrange
        var taxId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        
        var existingTax = Tax.Create("Old Tax", "Old Description", 5.0m, categoryId);

        var command = new UpdateTaxCommand
        {
            Id = taxId,
            Name = "Updated Tax",
            Description = "Updated Tax Description",
            Percentage = 15.5m,
            IdCategory = categoryId
        };

        _taxRepositoryMock.Setup(x => x.GetByIdAsync(taxId))
            .ReturnsAsync(existingTax);
        
        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync((Category?)null);

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
        _taxRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Tax>()), Times.Never);
    }

    [Fact]
    public async Task UpdateTaxCommandHandlerValidationFailure()
    {
        // Arrange
        var taxId = Guid.NewGuid();
        var categoryId = Guid.NewGuid();
        
        var existingTax = Tax.Create("Old Tax", "Old Description", 5.0m, categoryId);
        var category = Category.Create("Test Category", "Test Description", "TEST");

        var command = new UpdateTaxCommand
        {
            Id = taxId,
            Name = "", // Invalid name
            Description = "Updated Tax Description",
            Percentage = 15.5m,
            IdCategory = categoryId
        };

        _taxRepositoryMock.Setup(x => x.GetByIdAsync(taxId))
            .ReturnsAsync(existingTax);
        
        _categoryRepositoryMock.Setup(x => x.GetByIdAsync(categoryId))
            .ReturnsAsync(category);

        // Act & Assert
        await Assert.ThrowsAsync<ValidationException>(() => _handler.Handle(command, CancellationToken.None));
        _taxRepositoryMock.Verify(x => x.UpdateAsync(It.IsAny<Tax>()), Times.Never);
    }
}