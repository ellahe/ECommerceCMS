# Backend Development Commands

Run commands from the repository root unless otherwise specified.

## .NET SDK

```powershell
dotnet --version
dotnet --list-sdks
```

## Restore Dependencies

```powershell
dotnet restore .\backend\ECommerce.slnx
```

## Build Solution

```powershell
dotnet build .\backend\ECommerce.slnx
```

## Run Unit Tests

```powershell
dotnet test .\backend\tests\ECommerce.UnitTests\ECommerce.UnitTests.csproj
```

## Run Integration Tests

```powershell
dotnet test .\backend\tests\ECommerce.IntegrationTests\ECommerce.IntegrationTests.csproj
```

## Run All Tests

```powershell
dotnet test .\backend\ECommerce.slnx
```

## Run API

```powershell
dotnet run --project .\backend\src\ECommerce.API\ECommerce.API.csproj
```

## Clean Build Outputs

```powershell
dotnet clean .\backend\ECommerce.slnx
```

## Git Status

```powershell
git status
```

## Important Notes

- Run commands from the correct repository or worktree.
- Review changes before committing.
- Never commit passwords, secrets, or production connection strings.
- Keep local environment configuration out of source control.
- Run relevant tests after each significant implementation.
