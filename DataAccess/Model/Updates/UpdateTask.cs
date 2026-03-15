using DevExpress.Utils.About;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Helper;

namespace DataAccess.Model.Updates
{
    public  class UpdateTask
    {

        public int Id { get; set; }
        public int? SoftwareUserId { get; set; }
        public int? SoftwareId { get; set; }
        public string Miti { get; set; }
        public string Task { get; set; }
        public int TaskStatus { get; set; }
        public string SupportReqBy { get; set; }

        //public int ModifiedBy { get; set; }
        public int CreatedBy { get; set; }


        //public string FileName { get; set; }

        [NotMapped]
        public IFormFile File { get; set; }


    }

    public class FInfo
    {
        public string FileId { get; set; }
        public string FilePath { get; set; }
        public string Extension { get; set; }
    }

}
