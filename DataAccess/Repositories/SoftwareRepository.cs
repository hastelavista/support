using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using DataAccess.InterFaces;
using DataAccess.Model.setup;
using Helper;
using DataAccess.Model.Software;
using DataAccess.Model.Common;

namespace DataAccess.Repositories
{
    public class SoftwareRepository : ISoftwareRepository, IDisposable
    {
        private readonly DatabaseContext db;
        public SoftwareRepository(DatabaseContext db)
        {
            this.db = db;
        }

        #region Software

        public async Task<DataTable> GetSoftwareIdsBySoftwareUserId(int userId)
        {
            var q = @" SELECT Id,SoftwareName,SoftwareNameNp FROM dbo.SoftwareName WHERE Id IN 
                        (SELECT TRY_CAST (value as INT) FROM STRING_SPLIT(REPLACE(REPLACE(REPLACE((SELECT SoftwareId FROM dbo.SoftwareUser WHERE Id = @userId), '[', ''), ']', ''), ' ', ''), 
                        ','))";
            var p = db.SqlParameters.AddMore("@userId", userId);
            var ds = await db.ExecuteDataTableAsync(CommandType.Text, q, p);
            return ds;
        }

        #endregion


        #region SoftwareUsers
        public async Task<DataTable> GetSoftwareUsersFilteredAsync()
        {
            var query = @"SELECT su.Id ,su.ProvinceId ,su.DistrictId ,su.LocalBodyId, lb.NameNp as SoftwareUserName,lb.Name as SoftwareUserNameEng, su.SoftwareId, lb.IsNotLocalBody
                                FROM [dbo].[SoftwareUser] su
                                left join setup.LocalBody lb on lb.id = su.LocalBodyId
                                where su.IsDeleted = 0";

            var ds= await db.ExecuteDataTableAsync(CommandType.Text, query);
            return ds;
        }
        public async Task<DbResponse> InsertSoftwareUsersAsync(SoftwareUser  model)
        {
            //string query = @" 
            //            INSERT INTO dbo.SoftwareUser (ProvinceId, DistrictId, LocalBodyId, SoftwareId, ModifiedBy)
            //            VALUES (@ProvinceId, @DistrictId, @LocalBodyId, @SoftwareId, @ModifiedBy)
            //            ";
            var q = QueryBuilder.GetCommandText["Save_Companyuser"];

            var p = db.SqlParameters.AddMore("@ProvinceId", model.ProvinceId)
                                     .AddMore("@DistrictId", model.DistrictId)
                                     .AddMore("@LocalBodyId", model.LocalBodyId)
                                     .AddMore("@SoftwareId", model.SoftwareId.ConverToJSON(), true)
                                     .AddMore("@modifiedBy", model.ModifiedBy, true)
                                     .AddMore("@Id", model.Id) .AddMore("@CreatedBy", model.CreatedBy);
       
            var DbResponse = await db.ExecuteNonQueryAsync(CommandType.Text, q, p);
            return DbResponse;
        }

        //add form s/w user
        public async Task<DbResponse> AddSoftwareUsersAsync(SoftwareUserAdd model)
        {
            var q = QueryBuilder.GetCommandText["Save_Company_User_By_Name"];

            var p = db.SqlParameters.AddMore("@Id", model.Id)
                                    .AddMore("@ProvinceId", model.ProvinceId)
                                     .AddMore("@DistrictId", model.DistrictId)
                                     .AddMore("@SoftwareUserName", model.SoftwareUserName)
                                     .AddMore("@SoftwareUserNameNp", model.SoftwareUserNameNp)
                                     .AddMore("@SoftwareId", model.SoftwareId.ConverToJSON(), true)
                                     .AddMore("@modifiedBy", model.ModifiedBy, true)
                                     .AddMore("@CreatedBy", model.CreatedBy);

            var DbResponse = await db.ExecuteNonQueryAsync(CommandType.Text, q, p);
            return DbResponse;
        }

        public async Task<DbResponse> DeleteSoftwareUserAsync(int id)
        {
            string q = @"Update dbo.SoftwareUser Set IsDeleted = 1 WHERE id = @id";
            var p = new List<SqlParameter>();
            p.Add(new SqlParameter("@id", id));
            return await db.ExecuteNonQueryAsync(CommandType.Text, q, p);
        }
        #endregion



        #region  SoftwareUserDetails
        public async Task<DataTable> GetSoftwareUserName(int id)
        {
            var p = db.SqlParameters.AddMore("@Id", id);
            var query = @"select LocalBodyId , lb.NameNp as customerName  from dbo.SoftwareUser  su
                            inner join setup.LocalBody   lb  on lb.Id = su.LocalBodyId  where su.Id = @Id";
            var ds = await db.ExecuteDataTableAsync(CommandType.Text, query, p);
            return ds;
        }

        public async Task<DataTable> GetSoftwareUserDetails(int id, int permissionId)
        {
            var p = db.SqlParameters.AddMore("@Id", id);
            var query = @"SELECT csl.id, csl.SoftwareUserId, sn.SoftwareName, sn.SoftwareNameNp, csl.Miti, csl.Remarks, csl.SupportReqBy, csl.CreatedBy  FROM dbo.CustomerSupportList csl 
                          left join dbo.SoftwareName sn on csl.softwareId = sn.id
                          where  csl.IsDeleted = 0 and SoftwareUserId =@Id";

            if (permissionId != 1)
            {
                query += @" AND (IsTransaction = 0 OR IsTransaction IS NULL)";
            }
                var ds = await db.ExecuteDataTableAsync(CommandType.Text, query,p);
            return ds;
        }

        public async Task<DbResponse> InsertSoftwareUserDetails(SoftwareUserDetail model)
                {
            var q = QueryBuilder.GetCommandText["Save_SoftwareUserDetails"];

            var p = db.SqlParameters.AddMore("@Id", model.Id)
                                     .AddMore("@SoftwareUserId", model.SoftwareUserId)
                                     .AddMore("@SoftwareId", model.SoftwareId)
                                     .AddMore("@Miti", model.Miti)
                                     .AddMore("@SupportReqBy", model.SupportReqBy)
                                     .AddMore("@modifiedBy", model.ModifiedBy, true)
                                     .AddMore("@IsTransaction", model.IsTransaction , true)
                                     .AddMore("@Remarks", model.Remarks)
                                     .AddMore("@CreatedBy", model.CreatedBy)
;

            var DbResponse = await db.ExecuteNonQueryAsync(CommandType.Text, q, p);
            return DbResponse;
        }
        public async Task<DbResponse> DeleteSoftwareUserDetails(int id)
        {
            string query = @"Update dbo.CustomerSupportList Set IsDeleted = 1 WHERE id = @id";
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
