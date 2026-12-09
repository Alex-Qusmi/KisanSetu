package com.KisanSetu.KisanSetu.notification.service;

import com.KisanSetu.KisanSetu.farmer.entity.Farmer;
import com.KisanSetu.KisanSetu.information.entity.Information;
import org.springframework.stereotype.Service;

@Service
public class SmsService {
    private  final MessageBuilder messageBuilder;
    public SmsService(MessageBuilder messageBuilder) {
        this.messageBuilder = messageBuilder;
    }
    public boolean sendSms(Farmer farmer, Information information){
        String message = messageBuilder.buildMessage(information);
        String phone = farmer.getPhone();
        System.out.println("--------------------------------");
        System.out.println("        MOCK SMS SERVICE");
        System.out.println("--------------------------------");

        System.out.println("To: " + farmer.getPhone());
        System.out.println("Farmer: " + farmer.getName());
        System.out.println("Language: " + farmer.getLanguage());

        System.out.println("Message:");
        System.out.println(message);
        boolean delivered = phone != null && phone.matches("\\+?[0-9]{10,15}");
        if(delivered){
            System.out.println("Delivery Status: SUCCESS");
        } else {
            System.out.println("Delivery Status: FAILED");
        }
        System.out.println("--------------------------------");

        return delivered;
    }

}
