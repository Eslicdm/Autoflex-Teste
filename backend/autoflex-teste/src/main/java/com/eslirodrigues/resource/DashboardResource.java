package com.eslirodrigues.resource;

import com.eslirodrigues.dto.DashboardDTO;
import com.eslirodrigues.service.DashboardService;
import jakarta.inject.Inject;
import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;
import java.util.List;

@Path("/dashboard")
public class DashboardResource {

    @Inject
    DashboardService dashboardService;

    @GET
    @Produces(MediaType.APPLICATION_JSON)
    public List<DashboardDTO> getDashboard() {
        return dashboardService.getDashboardData();
    }
}