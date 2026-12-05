# Database (EF Core Code First)

Database name: **SchoolCodeFirstDb** on `localhost` (SQL Server).

There is no hand-written schema script on purpose. In Code First the C# model classes
(`Models/User.cs`, `Models/Course.cs`) and `Data/AppDbContext.cs` define the schema, and
migrations create it:

```
Add-Migration InitialCreate
Update-Database
```

`SchoolCodeFirstDb_Queries.sql` contains the verification, join and subquery queries to run afterwards.
