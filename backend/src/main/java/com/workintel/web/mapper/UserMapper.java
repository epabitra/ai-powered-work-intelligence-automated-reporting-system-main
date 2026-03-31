package com.workintel.web.mapper;

import com.workintel.domain.entity.User;
import com.workintel.web.dto.user.UserResponseDto;
import org.mapstruct.Mapper;
import org.mapstruct.MappingConstants;

@Mapper(componentModel = MappingConstants.ComponentModel.SPRING)
public interface UserMapper {

    UserResponseDto toResponse(User user);
}
