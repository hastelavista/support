using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.Model.setup
{
    public class FiscalYear
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Alias { get; set; }

        private string _startMiti;

        [NotMapped]
        public string StartMiti
        {
            get
            {
                return _startMiti;
            }
            set
            {
                _startMiti = value;
                _startDate = DateMiti.GetDateMiti.GetDate(value);
            }
        }

        private DateTime _startDate { get; set; }
        public DateTime StartDate
        {
            get
            {
                return _startDate;
            }
            set
            {
                _startMiti = DateMiti.GetDateMiti.GetMiti(value);
            }
        }

        private string _endMiti { get; set; }

        [NotMapped]
        public string EndMiti
        {
            get
            {
                return _endMiti;
            }
            set
            {
                _endMiti = value;
                _endDate = DateMiti.GetDateMiti.GetDate(value);
            }
        }

        private DateTime _endDate { get; set; }
        public DateTime EndDate
        {
            get
            {
                return _endDate;
            }
            set
            {
                _endMiti = DateMiti.GetDateMiti.GetMiti(value);
            }
        }
        public bool IsActive { get; set; }

        [NotMapped]
        public string CurrentMiti
        {
            get
            {
                return DateMiti.GetDateMiti.GetMiti(DateTime.Now);
            }
        }
    }
}
