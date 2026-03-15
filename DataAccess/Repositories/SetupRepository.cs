using DataAccess.InterFaces;
using DataAccess.Model.Common;
using DataAccess.Model.setup;
using DataAccess.Model.Setup;
using Helper;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.Repositories
{
    public class SetupRepository: ISetupRepository, IDisposable
    {
        private readonly DatabaseContext db;
        public SetupRepository(DatabaseContext context)
        {
            this.db = context;
        }



        #region Common Repository
        public async Task<List<Province>> GetProvincesAsync()
        {
            var q = @"Select Id, Name, NameNp,DisplayOrder from Setup.Province Order BY DisplayOrder";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<Province>().ToList();
        }
        public async Task<List<District>> GetDistrictAsync()
        {
            var q = @"Select Id, Name, NameNp, ProvinceId, DisplayOrder from Setup.District Order BY DisplayOrder";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<District>().ToList();
        }
        public async Task<List<LocalBody>> GetLocalBodyAsync()
        {
            var q = @"Select Id, Name , NameNp, DistrictId, IsMunicipality,DisplayOrder from Setup.LocalBody Order by  DisplayOrder ";
            var data  =  await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<LocalBody>().ToList();
        }
        public async Task<List<Ward>> GetWards()
        {
            var q = @"select Id, Name , NameNp from Setup.Ward";
            var data =  await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<Ward>().ToList();
        }
        public async Task<List<Department>> GetDepartments()
        {
            var q = @"Select * from Setup.Department order By DisplayOrder";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<Department>().ToList();
        }
        public async Task<GeneralSetting> GetCompanyInfo()
        {
            var q = @"Select * From [dbo].[GeneralSetting]";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            var result = data.TransformToObject<GeneralSetting>();
            return result;
        }
        public async Task<List<Permission>> GetPermissions()
        {
            var q = @"Select Id, Name , DisplayName, Module  from dbo.Permission";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<Permission>().ToList();
        }
        public async Task<FiscalYear> GetCurrentFiscalYear()
        {
            var q = @"SELECT Top 1 Id, Name from Setup.FiscalYear where IsActive = 1";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToObject<FiscalYear>();
        }
        public async Task<List<FiscalYear>> FiscalYearAll()
        {
            var q = @"Select Id , Name From Setup.FiscalYear Where IsDeleted = 0";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<FiscalYear>().ToList();
             
        }
        public async Task<List<DataAccess.Model.Common.TaskStatus>> TaskStatus()
        {
            var q = @"SELECT * from [dbo].[TaskStatus]";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            var result = data.TransformToList<DataAccess.Model.Common.TaskStatus>().ToList();
            return result;
        }

        #endregion


        #region FiscalYear

        public async Task<DataTable> GetFiscalYear(int skip, int take, string filter)
        {
            string qFilter = string.Empty;
            if (!string.IsNullOrEmpty(filter))
                qFilter = filter.BuildSQLFilter();

            var p = new List<SqlParameter>
            {
                new SqlParameter("skip", skip),
                new SqlParameter("take", take),
                new SqlParameter("filter", qFilter)
            };
            var q = QueryBuilder.GetCommandText["Setup_FiscalYear_Get"];
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q, p);

            data.ConvertDateColumnToMiti(mitiColumn: "StartMiti", dateColumn: "StartDate");
            data.ConvertDateColumnToMiti(mitiColumn: "EndMiti", dateColumn: "EndDate");

            return data;
        }

        public async Task<int> GetFiscalYearCount(string filter)
        {
            string qFilter = string.Empty;
            if (!string.IsNullOrEmpty(filter))
                qFilter = filter.BuildSQLFilter();

            var q = "Select Count(*) from Setup.FiscalYear Where IsDeleted = 0";
            if (!string.IsNullOrEmpty(qFilter))
                q += " And " + qFilter;

            var data = await db.ExecuteScalarAsync(CommandType.Text, q);
            return (int)data.Response;
        }
        public async Task<DbResponse> FiscalYearStatusChanged(int id)
        {
            var p = new List<SqlParameter>()
            {
                new SqlParameter("id", id)
            };
            var q = QueryBuilder.GetCommandText["Setup_FiscalYear_StatusChanged"];

            var dbResponse = await db.ExecuteNonQueryAsync(CommandType.Text, q, p);

            return dbResponse;
        }
        public async Task<DbResponse> SaveFiscalYear(FiscalYear model)
        {
            var p = model.PrepareSQLParameters();
            var q = QueryBuilder.GetCommandText["Setup_FiscalYear_Save"];

            var dbResponse = await db.ExecuteScalarAsync(CommandType.Text, q, p);
            if (!dbResponse.HasError)
                model.Id = (int)dbResponse.Response;

            return dbResponse;
        }
        public async Task<DbResponse> DeleteFiscalYear(int id)
        {
            var p = new List<SqlParameter>()
            {
                new SqlParameter("id", id)
            };
            var q = QueryBuilder.GetCommandText["Setup_FiscalYear_Delete"];

            var dbResponse = await db.ExecuteNonQueryAsync(CommandType.Text, q, p);

            return dbResponse;
        }

        #endregion


        #region Users
        public async Task<List<User>> GetUsers()
        {
            var q = @"Select Id, [Name],Username from dbo.[User] where IsActive = 1";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data.TransformToList<User>().ToList();
        }

        #endregion


        #region Software List
        public async Task<DataTable> GetSoftwares()
        {
            var q = @"Select * from dbo.SoftwareName where IsDeleted = 0";
            var data = await db.ExecuteDataTableAsync(CommandType.Text, q);
            return data;
        }
        public async Task<DbResponse> InsertSoftwareAsync(SoftwareList model)
        {
            string query = @"
                        IF @Id > 0
                        BEGIN
                            UPDATE dbo.SoftwareName 
                            SET 
                                SoftwareName = @SoftwareName,
                                SoftwareNameNp = @SoftwareNameNp
                            WHERE Id = @Id
                        END
                        ELSE
                        BEGIN
                            DECLARE @NextDisplayOrder INT;

                            SELECT @NextDisplayOrder = ISNULL(MAX(DisplayOrder), 0) + 1 
                            FROM dbo.SoftwareName 
                            WHERE ISNULL(IsDeleted, 0) = 0 AND DisplayOrder IS NOT NULL;

                            IF @NextDisplayOrder IS NULL
                                SET @NextDisplayOrder = 1;

                            INSERT INTO dbo.SoftwareName (SoftwareName, SoftwareNameNp, DisplayOrder)
                            VALUES (@SoftwareName, @SoftwareNameNp, @NextDisplayOrder);
                        END";

            var parameters = new List<SqlParameter>
            {
                new SqlParameter("@Id", model.Id),
                new SqlParameter("@SoftwareName", model.SoftwareName ?? (object)DBNull.Value),
                new SqlParameter("@SoftwareNameNp", model.SoftwareNameNp ?? (object)DBNull.Value),
                //new SqlParameter("@DisplayOrder", model.DisplayOrder)
            };
            var DbResponse = await db.ExecuteNonQueryAsync(CommandType.Text, query, parameters);

            return DbResponse;
        }
        public async Task<DbResponse> DeleteSoftwareAsync(int id)
        {
            string query = @"Update   dbo.SoftwareName Set  IsDeleted = 1 WHERE id = @id";
            var parameters = new List<SqlParameter>();
            parameters.Add(new SqlParameter("@id", id));
            return await db.ExecuteNonQueryAsync(CommandType.Text, query, parameters);
        }

        #endregion



        public void Dispose()
        {
            db.Dispose();
        }
    }
}
