using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace DataAccess.Model.Software
{
    public class SoftwareUserDetail
    {
        public int Id { get; set; }
        public int? SoftwareUserId { get; set; }
        public int? SoftwareId { get; set; }
        public string Miti { get; set; }
        public bool IsTransaction { get; set; }
        public string Remarks { get; set; }
        public string SupportReqBy { get; set; }
        public string ModifiedBy { get; set; }
        public int CreatedBy { get; set; }

        //public DateTime CreatedDate { get; set; }
        //public DateTime ModifiedDate { get; set; }
        //public int IsDeleted { get; set; }

    }
}
