package com.workintel.web.mapper;

import com.workintel.domain.entity.Report;
import com.workintel.web.dto.report.ReportResponseDto;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface ReportMapper {

    ReportResponseDto toResponse(Report entity);
}
