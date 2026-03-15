using DataAccess.Model.Updates;
using Helper;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.InterFaces
{
    public interface IUpdatesRepository: IDisposable
    {
        Task<DataTable> GetUpdateTaskLists(int? id);
        Task<int> SaveUpdateTasklist(UpdateTask model);

        Task<string?> GetUpdateTaskOldFilePath(int taskId);
        Task<DbResponse> SaveUpdateTaskFile(int taskId, FInfo fileInfo);

        Task<DbResponse> DeleteUpdateTasklist(int id);

        Task<DataTable> GetFilteredUpdateTaskLists(string? mitiFrom, string? mitiTo, int? softwareUserId, int? statusId, int? userId);


    }
}
