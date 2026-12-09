package com.KisanSetu.KisanSetu.notification.service;

import com.KisanSetu.KisanSetu.information.entity.Information;
import org.springframework.stereotype.Service;

@Service
public class MessageBuilder {
    public String buildMessage(Information information) {
        return """
                KisanSetu सूचना

                %s

                %s

                अधिक जानकारी:
                %s


                --------------------


                KisanSetu Update

                %s

                %s

                More Information:
                %s
                """.stripIndent().formatted(
                        information.getTitle(),
                        information.getDescription(),
                        information.getOfficialSource(),
                        information.getTitle(),
                        information.getDescription(),
                        information.getOfficialSource()
                );


    }
}
