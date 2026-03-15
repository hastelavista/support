using DataAccess.InterFaces;
using DataAccess.Model.Setup;
using DateMiti;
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
    public class ReportRepository: IReportRepository, IDisposable
    {
        private readonly DatabaseContext db;
        public ReportRepository(DatabaseContext db)
        {
            this.db = db;
        }

        #region प्रतिवेदन
        public async Task<DataTable> GetReport(string mitiFrom, string mitiTo, int? userId)
        {
            var p = db.SqlParameters.AddMore("@userId", userId)
                                     .AddMore("@mitiFrom", string.IsNullOrEmpty(mitiFrom) ? GetDateMiti.GetMiti(DateTime.Now) : mitiFrom)
                                    .AddMore("@mitiTo", string.IsNullOrEmpty(mitiTo) ? GetDateMiti.GetMiti(DateTime.Now) : mitiTo);
            var q = QueryBuilder.GetCommandText["Report_User_Get"];
            var ds = await db.ExecuteDataTableAsync(CommandType.Text, q, p);
            return ds;
        }

        #endregion

        #region Dashboard
        public async Task<DataTable> GetBarchartData(int? userId)
        {
            var p = db.SqlParameters.AddMore("@userId", userId);
            var q = QueryBuilder.GetCommandText["Dashboard.Data_Barchart"];
            var ds = await db.ExecuteDataTableAsync(CommandType.Text, q, p);
            return ds;
        }

        public async Task<DataTable> GetTodayUpdateTasks(int? userId)
        {
            var p = db.SqlParameters.AddMore("@userId", userId);
            var q = QueryBuilder.GetCommandText["Dashboard.Get_Today_UpdateTasksAdded"];
            var ds = await db.ExecuteDataTableAsync(CommandType.Text, q, p);
            return ds;
        }

        #endregion

        public void Dispose()
        {
            db.Dispose();
        }
    }
}
