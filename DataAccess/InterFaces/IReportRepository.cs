using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.InterFaces
{
    public interface IReportRepository: IDisposable
    {

        #region प्रतिवेदन
        Task<DataTable> GetReport(string mitiFrom, string mitiTo, int? userId);

        #endregion



        #region Dashboard
        Task<DataTable> GetBarchartData(int? userId);
        Task<DataTable> GetTodayUpdateTasks(int? userId);

        #endregion

    }
}
