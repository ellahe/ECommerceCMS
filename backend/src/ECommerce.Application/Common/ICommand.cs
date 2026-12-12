namespace ECommerce.Application.Common;

public interface ICommand { }

public interface ICommand<out TResult> : ICommand { }