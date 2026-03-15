using DataAccess.InterFaces;
using DataAccess.Model.Software;
using DataAccess.Model.Updates;
using DateMiti;
using Helper;
using System;
using System.Collections.Generic;
using System.Data;
using System.Data.SqlClient;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Hosting;


namespace DataAccess.Repositories
{
    public class UpdatesRepository: IUpdatesRepository, IDisposable
    {
        private readonly DatabaseContext _db;

        public UpdatesRepository(DatabaseContext db)
        {
            _db = db;
        }


        public async Task<DataTable> GetUpdateTaskLists(int? id)
        {
            var p = _db.SqlParameters.AddMore("@softwareUserId", id)
                                     .AddMore("@taskStatus", DBNull.Value)
                                     .AddMore("@mitiFrom", DBNull.Value)
                                     .AddMore("@mitiTo", DBNull.Value)
                                     .AddMore("@userId", DBNull.Value); 

            var q = QueryBuilder.GetCommandText["Updates.Update_Tasks_Get"];
            var ds = await _db.ExecuteDataTableAsync(CommandType.Text, q, p);
            return ds;
        }

        public async Task<DataTable> GetFilteredUpdateTaskLists(string? mitiFrom, string? mitiTo, int? softwareUserId, int? statusId, int? userId)
        {
            var p = _db.SqlParameters.AddMore("@softwareUserId", softwareUserId.HasValue ? softwareUserId.Value : DBNull.Value)
                                     .AddMore("@taskStatus", statusId.HasValue ? statusId.Value : DBNull.Value)
                                     .AddMore("@userId", userId.HasValue ? userId.Value : DBNull.Value)
                                     .AddMore("@mitiFrom", string.IsNullOrEmpty(mitiFrom) ? GetDateMiti.GetMiti(DateTime.Now) : mitiFrom)
                                     .AddMore("@mitiTo", string.IsNullOrEmpty(mitiTo) ? GetDateMiti.GetMiti(DateTime.Now) : mitiTo);

            var q = QueryBuilder.GetCommandText["Updates.Update_Tasks_Get"];
            var ds = await _db.ExecuteDataTableAsync(CommandType.Text, q, p);
            return ds;
        }

        public async Task<int> SaveUpdateTasklist(UpdateTask model)
        {

            var q = QueryBuilder.GetCommandText["Updates.Update_Tasks_Save"];

            var p = _db.SqlParameters.AddMore("@Id", model.Id)
                                     .AddMore("@SoftwareUserId", model.SoftwareUserId)
                                     .AddMore("@SoftwareId", model.SoftwareId.ConverToJSON(), true)
                                     .AddMore("@Miti", model.Miti)
                                     .AddMore("@Task", model.Task)
                                     .AddMore("@TaskStatus", model.TaskStatus)
                                     .AddMore("@SupportReqBy", model.SupportReqBy)
                                     //.AddMore("@ModifiedBy", model.ModifiedBy, true)
                                     .AddMore("@CreatedBy", model.CreatedBy);

            var response = await _db.ExecuteScalarAsync(CommandType.Text, q, p);
            return Convert.ToInt32(response.Response); ;
        }

        public async Task<string?> GetUpdateTaskOldFilePath(int taskId)
        {
            var q = @"SELECT FilePath FROM dbo.UpdateTaskFile WHERE UpdateTaskId = @TaskId";
            var p = _db.SqlParameters.AddMore("@TaskId", taskId);

            var response = await _db.ExecuteScalarAsync(CommandType.Text, q, p);
            return response?.Response?.ToString();
        }
        public async Task<DbResponse> SaveUpdateTaskFile(int taskId, FInfo fileInfo)
        {
            //var q = @"INSERT INTO dbo.UpdateTaskFile (UpdateTaskId, FileId, FilePath, Extension)
            //  VALUES (@TaskId, @FileId, @FilePath, @Extension)";

            var q = QueryBuilder.GetCommandText["Updates.Update_Task_File_Save"];
            var p = _db.SqlParameters
                       .AddMore("@TaskId", taskId)
                       .AddMore("@FileId", fileInfo.FileId)
                       .AddMore("@FilePath", fileInfo.FilePath)
                       .AddMore("@Extension", fileInfo.Extension);

            var response = await _db.ExecuteNonQueryAsync(CommandType.Text, q, p);
            return response;

        }


        public async Task<DbResponse> DeleteUpdateTasklist(int id)
        {
            string q = @" BEGIN TRANSACTION;

                         Update dbo.UpdateTasks Set IsDeleted = 1 WHERE id = @id;
                         UPDATE dbo.UpdateTaskFile SET IsDeleted = 1 WHERE UpdateTaskId = @id; 
                        
                        COMMIT TRANSACTION;  ";
            var p = new List<SqlParameter>();
            p.Add(new SqlParameter("@id", id));
            return await _db.ExecuteNonQueryAsync(CommandType.Text, q, p);
        }

        

        public void Dispose()
        {
            _db.Dispose();
        }
    }
}
